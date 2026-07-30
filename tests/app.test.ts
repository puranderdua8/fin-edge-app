/**
 * Tests for the app entry point and global middleware wiring.
 * Members 1/2/4 should add endpoint tests as they implement their modules.
 */
import request from 'supertest';
import app from '../src/app';

describe('GET /health', () => {
  it('reports the server is running', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('error handling middleware', () => {
  it('returns a JSON 404 for unknown routes', async () => {
    const res = await request(app).get('/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body).toMatchObject({ status: 'error' });
  });

  it('returns 400 for malformed JSON bodies', async () => {
    const res = await request(app)
      .post('/health')
      .set('Content-Type', 'application/json')
      .send('{not valid json');
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/malformed json/i);
  });
});
