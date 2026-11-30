import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import { INITIAL_CLUSTERS, INITIAL_TICKETS } from '../src/data/syntheticData';
import { matchComplaintToCluster } from '../src/lib/clusterEngine';
import { redactPII } from '../src/lib/piiRedactor';
import {
  AdvisoryNoticeText,
  getConfiguredModel,
  isGeminiConfigured,
  synthesizeComplaintMatchExplanation,
  synthesizeCopilotResponse,
} from './geminiService';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));

// Security Headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// In-memory sliding-window rate limiter: 30 req/min/IP on /api/*
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 30;
const ipHits = new Map<string, number[]>();

function apiRateLimiter(req: Request, res: Response, next: NextFunction) {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const timestamps = (ipHits.get(clientIp) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );

  if (timestamps.length >= RATE_MAX_REQUESTS) {
    res.status(429).json({
      ok: false,
      error: 'Rate limit exceeded (30 requests/minute). Please retry shortly.',
    });
    return;
  }

  timestamps.push(now);
  ipHits.set(clientIp, timestamps);
  next();
}

const DistrictSchema = z.enum(['Bhopal', 'Indore', 'Gwalior', 'Jabalpur', 'Ujjain']);

const AnalyzeComplaintSchema = z.object({
  rawText: z.string().trim().min(1, 'Complaint text is required').max(1000),
  district: DistrictSchema,
  ward: z.string().trim().min(1, 'Ward is required').max(120),
});

const CopilotRequestSchema = z.object({
  query: z.string().trim().min(1, 'Query is required').max(600),
  language: z.enum(['en', 'hi']),
  clusterContext: z.object({
    id: z.string().min(1),
    title: z.string().min(1),
    district: DistrictSchema,
    ward: z.string().min(1),
    rootCause: z.string().min(1),
    ticketCount: z.number().int().min(0),
    velocityChangePct: z.number(),
    hollowClosureRisk: z.enum(['High', 'Medium', 'Low']),
    sampleRedactedSnippets: z.array(z.string()).max(10),
  }),
});

// 1. GET /api/health
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    status: 'healthy',
    aiConfigured: isGeminiConfigured(),
    model: getConfiguredModel(),
  });
});

// 2. POST /api/analyze-complaint
app.post('/api/analyze-complaint', apiRateLimiter, async (req: Request, res: Response) => {
  const parsed = AnalyzeComplaintSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      ok: false,
      error: parsed.error.issues[0]?.message || 'Invalid complaint payload',
    });
    return;
  }

  const { rawText, district, ward } = parsed.data;

  // CRITICAL ZERO-PII GATE: Strip PII immediately before any matching or LLM call
  const redaction = redactPII(rawText);

  const localMatch = matchComplaintToCluster(
    redaction.redactedText,
    district,
    ward,
    INITIAL_CLUSTERS,
    INITIAL_TICKETS
  );

  const matchedCluster =
    INITIAL_CLUSTERS.find((c) => c.id === localMatch.matchedClusterId) ??
    INITIAL_CLUSTERS[0];

  const synthesis = await synthesizeComplaintMatchExplanation({
    redactedText: redaction.redactedText,
    district,
    ward,
    matchedCluster,
    localMatch,
  });

  res.json({
    ok: true,
    engineMode: synthesis.engineMode,
    redaction,
    taxonomy: localMatch.taxonomy,
    matchedClusterId: localMatch.matchedClusterId,
    similarityScore: localMatch.similarityScore,
    nearDuplicateCount: localMatch.nearDuplicateCount,
    explanationEn: synthesis.explanationEn,
    explanationHi: synthesis.explanationHi,
    advisoryNotice: AdvisoryNoticeText,
  });
});

// 3. POST /api/copilot
app.post('/api/copilot', apiRateLimiter, async (req: Request, res: Response) => {
  const parsed = CopilotRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      ok: false,
      error: parsed.error.issues[0]?.message || 'Invalid copilot request payload',
    });
    return;
  }

  const { query, language, clusterContext } = parsed.data;

  // CRITICAL ZERO-PII GATE: Scrub officer query before LLM synthesis
  const queryRedaction = redactPII(query);

  const output = await synthesizeCopilotResponse({
    redactedQuery: queryRedaction.redactedText,
    language,
    clusterContext,
  });

  res.json({
    ok: true,
    ...output,
  });
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(DIST_DIR));
    app.get(/.*/, (_req: Request, res: Response) => {
      res.sendFile(path.join(DIST_DIR, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NivaranIQ 181 server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start NivaranIQ 181 server:', err);
  process.exit(1);
});
