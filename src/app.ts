/**
 * Fin Edge — application entry point (Member 3 owns setup & middleware wiring).
 *
 * Middleware order matters:
 *   json body parsing → cors → request logging → routes → 404 → error handler
 */
import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/logger';

const app = express();

app.use(express.json());
app.use(cors());
app.use(requestLogger);

// Health check — verifies the server is running
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// TODO: mount module routers here as they are implemented —
//   /users (Member 1), /transactions (Member 2), /summary (Member 4)

// Must stay after all routes
app.use(notFoundHandler);
app.use(errorHandler);

// Only bind a port when run directly — tests import `app` via supertest instead
if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => {
    console.log(`Fin Edge API listening on http://localhost:${port}`);
  });
}

export default app;
