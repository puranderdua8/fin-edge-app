/**
 * Unit tests for Member 3's middleware (validator + error handler).
 *
 * The transaction routes belong to Member 2 and are not implemented yet, so
 * these tests mount the middleware on a small scratch Express app — exactly
 * how the real routes will use it.
 */
import express from 'express';
import request from 'supertest';
import { errorHandler } from '../src/middleware/errorHandler';
import { validateNewTransaction, validateTransactionUpdate } from '../src/middleware/validator';
import { NotFoundError } from '../src/utils/errors';

const buildApp = () => {
  const app = express();
  app.use(express.json());

  app.post('/transactions', validateNewTransaction, (req, res) => {
    res.status(201).json(req.body);
  });
  app.patch('/transactions/:id', validateTransactionUpdate, (req, res) => {
    res.status(200).json(req.body);
  });

  // Async handlers with NO catchAsync wrapper — Express 5 must forward
  // their rejections to the error handler on its own.
  app.get('/async-app-error', async () => {
    throw new NotFoundError('Transaction');
  });
  app.get('/async-crash', async () => {
    throw new Error('unexpected bug');
  });

  app.use(errorHandler);
  return app;
};

describe('transaction validation middleware', () => {
  it('accepts a valid new transaction', async () => {
    const res = await request(buildApp())
      .post('/transactions')
      .send({ type: 'expense', amount: 42.5, date: '2026-07-30', category: 'groceries' });
    expect(res.status).toBe(201);
  });

  it('accepts an uncategorised transaction (category is optional)', async () => {
    const res = await request(buildApp())
      .post('/transactions')
      .send({ type: 'income', amount: 1000, date: '2026-07-30' });
    expect(res.status).toBe(201);
  });

  it('rejects a new transaction missing the mandatory fields', async () => {
    const res = await request(buildApp()).post('/transactions').send({ category: 'misc' });
    expect(res.status).toBe(400);
    expect(res.body.status).toBe('error');
    expect(res.body.details).toEqual(
      expect.arrayContaining([
        expect.stringContaining('"type"'),
        expect.stringContaining('"amount"'),
        expect.stringContaining('"date"'),
      ])
    );
  });

  it('rejects invalid field values with one message per problem', async () => {
    const res = await request(buildApp())
      .post('/transactions')
      .send({ type: 'loan', amount: -50, date: 'yesterday' });
    expect(res.status).toBe(400);
    expect(res.body.details).toHaveLength(3);
  });

  it('rejects unknown fields', async () => {
    const res = await request(buildApp())
      .post('/transactions')
      .send({ type: 'expense', amount: 10, date: '2026-07-30', wallet: 'cash' });
    expect(res.status).toBe(400);
    expect(res.body.details).toEqual([expect.stringContaining('"wallet"')]);
  });

  it('accepts a partial update', async () => {
    const res = await request(buildApp()).patch('/transactions/123').send({ amount: 99 });
    expect(res.status).toBe(200);
  });

  it('rejects an empty update body', async () => {
    const res = await request(buildApp()).patch('/transactions/123').send({});
    expect(res.status).toBe(400);
    expect(res.body.details).toContain('At least one field must be provided to update');
  });
});

describe('error handler with Express 5 async handlers (no catchAsync)', () => {
  it('maps a thrown AppError from an async handler to its status code', async () => {
    const res = await request(buildApp()).get('/async-app-error');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ status: 'error', message: 'Transaction not found' });
  });

  it('maps an unexpected async error to a generic 500', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const res = await request(buildApp()).get('/async-crash');
    expect(res.status).toBe(500);
    expect(res.body.message).toBe('Internal server error');
    expect(consoleSpy).toHaveBeenCalled();
  });
});
