import express, { Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger';
import organizationRoutes from './routes/organization.routes';
import userRoutes from './routes/user.routes';
import orderRoutes from './routes/order.routes';
import { HealthController } from './controllers/health.controller';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.middleware';
import { organizationRateLimiter } from './middleware/rateLimit.middleware';
import logger from './config/logger';

export function createApp(): Application {
  const app = express();

  app.use(helmet());
  app.use(cors());

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use((req, _res, next) => {
    logger.info(`${req.method} ${req.path}`);
    next();
  });

  app.use(organizationRateLimiter());

  app.use('/api/organizations', organizationRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/orders', orderRoutes);

  const healthController = new HealthController();
  app.get('/health', healthController.liveness);
  app.get('/readiness', healthController.readiness);

  app.use('/swagger', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.get('/', (_req, res) => {
    res.json({
      message: 'Server Node Exercise API',
      version: '1.0.0',
      documentation: '/swagger',
      health: '/health',
      readiness: '/readiness',
    });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
