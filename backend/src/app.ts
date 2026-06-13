import cors from 'cors';
import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import { resolve } from 'node:path';
import { env, isProduction } from './config/env.js';
import { SESSION_COOKIE_NAME, SESSION_MAX_AGE_MS } from './config/security.js';
import { apiRoutes } from './api-gateway/http.routes.js';
import { registerAuditEventHandlers } from './modules/audit/audit.subscribers.js';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js';
import { requestContext } from './middlewares/requestContext.js';
import { PrismaSessionStore } from './infrastructure/session/prismaSessionStore.js';
import { sessionSecretService } from './infrastructure/session/sessionSecret.service.js';

export function createApp() {
  registerAuditEventHandlers();

  const app = express();

  app.disable('x-powered-by');
  app.use(requestContext);
  app.use(helmet());
  app.use(
    cors({
      origin: env.frontendOrigin,
      credentials: true
    })
  );
  app.use(express.json({ limit: '64kb' }));
  app.use(
    '/uploads', (_req, res, next) => { res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin'); next(); },
    express.static(resolve(process.cwd(), env.uploadsRootDirectory), { dotfiles: 'deny' })
  );

  app.use(
    session({
      name: SESSION_COOKIE_NAME,
      secret: sessionSecretService.getSecrets(),
      store: new PrismaSessionStore(),
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: isProduction,
        maxAge: SESSION_MAX_AGE_MS
      }
    })
  );

  app.use('/api', apiRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
