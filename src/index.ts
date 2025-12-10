import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/database';
import { config } from './config/env';
import logger from './config/logger';

async function start() {
  try {
    await import('./models');
    await connectDatabase();
    const app = createApp();
    const server = app.listen(config.app.port, () => {
      logger.info(`Server is running on port ${config.app.port}`);
      logger.info(`Environment: ${config.app.env}`);
      logger.info(`Swagger documentation: http://localhost:${config.app.port}/swagger`);
    });

    const gracefulShutdown = async () => {
      logger.info('Received shutdown signal, closing server gracefully...');

      server.close(async () => {
        logger.info('HTTP server closed');

        try {
          await disconnectDatabase();
          logger.info('Database connection closed');
          process.exit(0);
        } catch (error) {
          logger.error('Error during shutdown:', error);
          process.exit(1);
        }
      });

      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

start();
