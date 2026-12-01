import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { z } from 'zod';
import { INITIAL_CLUSTERS, INITIAL_TICKETS } from '../src/data/syntheticData';
import { matchComplaintToCluster } from '../src/lib/clusterEngine';
import { redactPII } from '../src/lib/piiRedactor';
import { sanitizeForPrompt, stripControlChars } from '../src/lib/securityUtils';
import {
  AdvisoryNoticeText,
  getConfiguredModel,
  isGeminiConfigured,
  synthesizeComplaintMatchExplanation,
  synthesizeCopilotResponse,
} from './geminiService';
import {
  createRateLimiter,
  sanitizedErrorHandler,
  securityHeadersMiddleware,
} from './security';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Strict 16KB JSON payload cap to block payload flooding
app.use(express.json({ limit: '16kb' }));

// Enterprise HTTP Security Headers & CSP
app.use(securityHeadersMiddleware);

// Sliding-window IP rate limiter: 30 req/min/IP with Retry-After header
const apiRateLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 30,
});

const safeText = (maxLen: number, emptyMsg: string) =>
  z
    .string()
    .transform((v) => stripControlChars(v))
    .pipe(z.string().min(1, emptyMsg).max(maxLen));

const DistrictSchema = z.enum(['Bhopal', 'Indore', 'Gwalior', 'Jabalpur', 'Ujjain']);

const AnalyzeComplaintSchema = z.object({
  rawText: safeText(1000, 'Complaint text is required'),
  district: DistrictSchema,
  ward: safeText(120, 'Ward is required'),
});

const CopilotRequestSchema = z.object({
  query: safeText(600, 'Query is required'),
  language: z.enum(['en', 'hi']),
  clusterContext: z.object({
    id: safeText(64, 'Cluster ID is required'),
    title: safeText(200, 'Cluster title is required'),
    district: DistrictSchema,
    ward: safeText(120, 'Ward is required'),
    rootCause: safeText(500, 'Root cause is required'),
    ticketCount: z.number().int().min(0).max(100_000),
    velocityChangePct: z.number().min(-100).max(5000),
    hollowClosureRisk: z.enum(['High', 'Medium', 'Low']),
    sampleRedactedSnippets: z.array(safeText(500, 'Snippet required')).max(10),
  }),
});

// 1. GET /api/health
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    status: 'healthy',
    aiConfigured: isGeminiConfigured(),
    model: getConfiguredModel(),
    securityControls: {
      cspEnabled: true,
      rateLimitPerMin: 30,
      maxBodyKb: 16,
      zeroPiiServerGate: true,
      advisoryOnlyGuardrail: true,
    },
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

  // MANDATORY SERVER ZERO-PII GATE: Strip PII before any matching or LLM call; rawText is never stored or logged
  const redaction = redactPII(rawText);
  const promptSafe = sanitizeForPrompt(redaction.redactedText);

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
    redactedText: promptSafe.sanitized,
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

  // MANDATORY SERVER ZERO-PII + PROMPT-INJECTION GATE
  const queryRedaction = redactPII(query);
  const queryPromptSafe = sanitizeForPrompt(queryRedaction.redactedText);
  const sanitizedSnippets = clusterContext.sampleRedactedSnippets.map(
    (s) => sanitizeForPrompt(redactPII(s).redactedText).sanitized
  );

  const output = await synthesizeCopilotResponse({
    redactedQuery: queryPromptSafe.sanitized,
    language,
    clusterContext: {
      ...clusterContext,
      sampleRedactedSnippets: sanitizedSnippets,
    },
  });

  res.json({
    ok: true,
    ...output,
  });
});

// Sanitized error handler (blocks stack trace leaks, handles 413/400)
app.use(sanitizedErrorHandler);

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
