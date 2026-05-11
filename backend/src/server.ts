import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { logError } from './utils/logger.js';

const app = createApp();
const server = app.listen(env.port, () => {
  console.log(`REGEXRIDDLE backend running on http://localhost:${env.port}`);
});

async function shutdown() {
  console.log('Shutting down backend...');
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
