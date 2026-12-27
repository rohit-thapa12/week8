import { existsSync } from 'node:fs';
import path from 'node:path';
import express from 'express';
import helmet from 'helmet';
import { errorHandler, notFound } from './middleware/errors.js';
import { requireAuth } from './middleware/requireAuth.js';
import { authRoutes } from './routes/authRoutes.js';
import { taskRoutes } from './routes/taskRoutes.js';

const production = process.env.NODE_ENV === 'production';
const frontend = path.join(import.meta.dirname, '../../frontend/dist');

export const app = express();

app.use(
  helmet({
    // Forcing HTTPS would break http://localhost in some browsers.
    contentSecurityPolicy: { directives: { upgradeInsecureRequests: production ? [] : null } },
  }),
);
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/tasks', requireAuth, taskRoutes);
app.use('/api', notFound);

// After "npm run build", this server also delivers the website.
if (existsSync(frontend)) {
  app.use(express.static(frontend));
  app.get('/{*page}', (_req, res) => res.sendFile(path.join(frontend, 'index.html')));
}

app.use(notFound);
app.use(errorHandler);
