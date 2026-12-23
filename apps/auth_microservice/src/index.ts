import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';

import { authRoutes } from './routes/auth.js';

import { loadEnvironment } from './config/env.config.js';
import { initInfra, closeInfra } from './config/infra.js';

loadEnvironment();

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);

app.get('/health', async (_req, res) => {
  res.json({ status: 'OK', service: 'auth-microservice' });
});

const bootstrap = async () => {
  let server: ReturnType<typeof app.listen> | undefined;

  const shutdown = async (exitCode = 0) => {
    console.log('Shutting down auth-microservice...');
    server?.close();
    await closeInfra();
    process.exit(exitCode);
  };

  try {
    initInfra();

    const port = Number(process.env.AUTH_SERVICE_PORT) || 3001;
    server = app.listen(port, () => {
      console.log(`Auth microservice successfully started on port ${port}`);
    });

    process.on('SIGINT', () => shutdown(0));
    process.on('SIGTERM', () => shutdown(0));
  } catch (error) {
    console.error('Auth microservice failed:', error);
    await shutdown(1);
  }
};

bootstrap();
