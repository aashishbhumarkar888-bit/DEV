import type { NextFunction, Request, Response } from 'express';

/**
 * Enterprise HTTP Security Headers & Content Security Policy middleware.
 * Explicitly permits Google Fonts and OpenStreetMap raster tiles (keyless).
 */
export function securityHeadersMiddleware(
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  const isProd = process.env.NODE_ENV === 'production';

  const cspDirectives = [
    "default-src 'self'",
    isProd
      ? "script-src 'self'"
      : "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https://tile.openstreetmap.org https://*.tile.openstreetmap.org",
    isProd
      ? "connect-src 'self' https://tile.openstreetmap.org https://*.tile.openstreetmap.org"
      : "connect-src 'self' ws://localhost:* http://localhost:* https://tile.openstreetmap.org https://*.tile.openstreetmap.org",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), payment=()');
  res.setHeader('Content-Security-Policy', cspDirectives);
  res.removeHeader('X-Powered-By');
  next();
}

export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
}

/**
 * Sliding-window IP rate limiter returning HTTP 429 with Retry-After header.
 */
export function createRateLimiter(options: RateLimiterOptions) {
  const { windowMs, maxRequests } = options;
  const ipHits = new Map<string, number[]>();

  return function rateLimiterMiddleware(
    req: Request,
    res: Response,
    next: NextFunction
  ): void {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const recent = (ipHits.get(clientIp) ?? []).filter(
      (ts) => now - ts < windowMs
    );

    if (recent.length >= maxRequests) {
      const oldestTs = recent[0] ?? now;
      const retryAfterSec = Math.max(
        1,
        Math.ceil((windowMs - (now - oldestTs)) / 1000)
      );
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        ok: false,
        error: `Rate limit exceeded (${maxRequests} requests/minute). Please retry in ${retryAfterSec}s.`,
      });
      return;
    }

    recent.push(now);
    ipHits.set(clientIp, recent);
    next();
  };
}

/**
 * Sanitized Express error handler: handles payload-too-large / invalid JSON
 * and unexpected server errors without leaking stack traces.
 */
export function sanitizedErrorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  if (res.headersSent) {
    next(err);
    return;
  }

  const typedErr = err as { status?: number; type?: string };
  if (typedErr?.type === 'entity.too.large' || typedErr?.status === 413) {
    res.status(413).json({
      ok: false,
      error: 'Request payload exceeds the 16KB security limit.',
    });
    return;
  }

  if (typedErr?.type === 'entity.parse.failed' || typedErr?.status === 400) {
    res.status(400).json({
      ok: false,
      error: 'Malformed JSON request body.',
    });
    return;
  }

  res.status(500).json({
    ok: false,
    error: 'Internal processing error. No sensitive details exposed.',
  });
}
