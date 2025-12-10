import { Request, Response } from 'express';
import { sequelize } from '../config/database';
import { cacheService } from '../middleware/cache.middleware';

export class HealthController {
  async liveness(_req: Request, res: Response) {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  }

  async readiness(_req: Request, res: Response) {
    try {
      await sequelize.authenticate();

      const cacheReady = cacheService !== null;

      res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        checks: {
          database: 'connected',
          cache: cacheReady ? 'ready' : 'not initialized',
        },
      });
    } catch (error) {
      res.status(503).json({
        status: 'error',
        timestamp: new Date().toISOString(),
        checks: {
          database: 'disconnected',
          cache: 'unknown',
        },
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}
