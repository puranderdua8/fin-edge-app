/**
 * Fin Edge — application entry point.
 * Minimal bootstrap for the initial setup: an Express server with a
 * /health route to verify it is running. Routes, middleware, and the
 * rest of the modules are wired in by their owners on feature branches.
 */
import 'dotenv/config';
import express from 'express';

const app = express();

app.use(express.json());

// Health check — verifies the server is running
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// Only bind a port when run directly — tests import `app` instead
if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => {
    console.log(`Fin Edge API listening on http://localhost:${port}`);
  });
}

export default app;
