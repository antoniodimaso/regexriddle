import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './infrastructure/prisma/client.js';
import { registerAuditEventHandlers } from './modules/audit/audit.subscribers.js';
import { startSessionMaintenanceJobs } from './infrastructure/session/sessionMaintenance.service.js';
import { logSessionSecretStartupFailure, sessionSecretService } from './infrastructure/session/sessionSecret.service.js';
import { logError } from './shared/logging/logger.js';

registerAuditEventHandlers();

try {
  await sessionSecretService.initialize();
} catch (error) {
  logSessionSecretStartupFailure(error);
  process.exit(1);
}

const stopSessionMaintenanceJobs = startSessionMaintenanceJobs();
const app = createApp();
const server = app.listen(env.port, () => {
  console.log(`REGEXRIDDLE backend running on http://localhost:${env.port}`);
});

async function shutdown() {
  console.log('Shutting down backend...');
  stopSessionMaintenanceJobs();
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('unhandledRejection', (reason) => {
  logError({
    message: 'Unhandled promise rejection',
    error: reason,
    source: 'process'
  });
});

process.on('uncaughtException', (error) => {
  logError({
    message: 'Uncaught exception',
    error,
    source: 'process'
  });
  process.exit(1);
});

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
