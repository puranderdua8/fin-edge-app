/**
 * Transaction input validation middleware (Member 3), built on Joi schemas.
 *
 * - validateNewTransaction    → POST  /transactions
 *                               ('type', 'amount', and 'date' are mandatory;
 *                               'category' is optional — uncategorised is fine)
 * - validateTransactionUpdate → PATCH /transactions/:id (any subset of fields,
 *                               but at least one, and every field present must
 *                               be valid)
 *
 * On failure, forwards a ValidationError which the global error handler
 * turns into a 400 response listing every problem found.
 */
import { NextFunction, Request, Response } from 'express';
import Joi from 'joi';
import { ValidationError } from '../utils/errors';

const transactionFields = {
  type: Joi.string().valid('income', 'expense'),
  amount: Joi.number().positive(),
  /** ISO 8601 string, e.g. '2026-07-30' — kept as a string in storage. */
  date: Joi.string().isoDate(),
  category: Joi.string().trim().min(1),
  description: Joi.string().allow(''),
};

const newTransactionSchema = Joi.object({
  ...transactionFields,
  type: transactionFields.type.required(),
  amount: transactionFields.amount.required(),
  date: transactionFields.date.required(),
});

const updateTransactionSchema = Joi.object(transactionFields)
  .min(1)
  .messages({ 'object.min': 'At least one field must be provided to update' });

const validate =
  (schema: Joi.ObjectSchema) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    // In Express 5, req.body is undefined when no body was sent
    const { error, value } = schema.validate(req.body ?? {}, {
      abortEarly: false, // report every problem, not just the first
      convert: false, // no coercion — clients must send correct types
    });

    if (error) {
      const details = error.details.map((d) => d.message);
      return next(new ValidationError('Transaction validation failed', details));
    }

    req.body = value;
    next();
  };

export const validateNewTransaction = validate(newTransactionSchema);
export const validateTransactionUpdate = validate(updateTransactionSchema);
