/**
 * Global error handling (Member 3).
 *
 * Wiring order in app.ts matters:
 *   1. all routes
 *   2. notFoundHandler  (catches unmatched routes)
 *   3. errorHandler     (must be LAST — the 4-arg signature marks it as
 *                        Express error middleware)
 */
import { NextFunction, Request, Response } from 'express';
import { AppError, NotFoundError } from '../utils/errors';

// Note: no catchAsync wrapper is needed on Express 5 — async handlers that
// throw or reject automatically forward the error to this middleware.

/** 404 for any request that no route matched. */
export const notFoundHandler = (req: Request, _res: Response, next: NextFunction): void => {
  next(new NotFoundError(`Route ${req.method} ${req.originalUrl}`));
};

/** Global error handler — converts every error into a consistent JSON shape. */
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- Express requires the 4-arg signature
  _next: NextFunction
): void => {
  // Known, expected failures thrown by our own code
  if (err instanceof AppError && err.isOperational) {
    res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
      ...(err.details && { details: err.details }),
    });
    return;
  }

  // Malformed JSON body rejected by express.json()
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      status: 'error',
      message: 'Malformed JSON in request body',
    });
    return;
  }

  // Anything else is an unexpected bug — log it, hide internals from the client
  console.error(`[error] ${req.method} ${req.originalUrl} —`, err.stack ?? err);
  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
  });
};
