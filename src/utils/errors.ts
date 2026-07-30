/**
 * Custom error classes (Member 3 — error handling).
 *
 * Throw these from anywhere in the app (controllers, services, middleware);
 * the global error handler in middleware/errorHandler.ts turns them into
 * consistent JSON responses with the right HTTP status code.
 */

export class AppError extends Error {
  public readonly statusCode: number;
  /** Operational errors are expected failures (bad input, missing resource)
   *  as opposed to programmer bugs. The error handler uses this to decide
   *  how much detail is safe to expose to the client. */
  public readonly isOperational: boolean;
  public readonly details?: string[];

  constructor(message: string, statusCode = 500, details?: string[]) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = true;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

/** 400 — request body/params failed validation. */
export class ValidationError extends AppError {
  constructor(message = 'Invalid request data', details?: string[]) {
    super(message, 400, details);
  }
}

/** 401 — missing or invalid credentials/session token. */
export class UnauthorizedError extends AppError {
  constructor(message = 'Authentication required') {
    super(message, 401);
  }
}

/** 404 — the requested resource does not exist. */
export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404);
  }
}

/** 409 — e.g. registering a user with an email that is already taken. */
export class ConflictError extends AppError {
  constructor(message = 'Resource already exists') {
    super(message, 409);
  }
}
