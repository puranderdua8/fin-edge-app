/**
 * Request logging middleware (Member 3).
 *
 * Logs one line per request once the response has finished, e.g.:
 *   [2026-07-29T10:15:02.123Z] POST /transactions 201 12ms
 */
import { NextFunction, Request, Response } from 'express';

export const requestLogger = (req: Request, res: Response, next: NextFunction): void => {
  const startedAt = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ` +
        `${res.statusCode} ${durationMs.toFixed(1)}ms`
    );
  });

  next();
};
