import { Request, Response, NextFunction } from 'express';
import { LRUCache } from 'lru-cache';
import etag from 'etag';
import { config } from '../config/env';

interface CacheEntry {
  body: unknown;
  etag: string;
}

export const cacheService = new LRUCache<string, CacheEntry>({
  max: 500, // Maximum number of items
  ttl: config.cache.ttlSeconds * 1000, // TTL in milliseconds
});

export const clientCacheMiddleware = (maxAge: number) => {
  return (_req: Request, res: Response, next: NextFunction) => {
    res.set('Cache-Control', `public, max-age=${maxAge}`);
    next();
  };
};

export const etagCacheMiddleware = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    const originalJson = res.json.bind(res);

    res.json = function (body: unknown) {
      const etagValue = etag(JSON.stringify(body));
      res.set('ETag', etagValue);

      if (req.headers['if-none-match'] === etagValue) {
        return res.status(304).end();
      }

      return originalJson(body);
    };

    next();
  };
};

export const serverCacheMiddleware = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.method !== 'GET') {
      return next();
    }

    const cacheKey = `${req.originalUrl || req.url}`;
    const cached = cacheService.get(cacheKey);

    if (cached) {
      if (req.headers['if-none-match'] === cached.etag) {
        return res.status(304).end();
      }
      res.set('ETag', cached.etag);
      res.set('X-Cache', 'HIT');
      return res.json(cached.body);
    }

    const originalJson = res.json.bind(res);
    res.json = function (body: unknown) {
      const etagValue = etag(JSON.stringify(body));
      cacheService.set(cacheKey, { body, etag: etagValue });
      res.set('ETag', etagValue);
      res.set('X-Cache', 'MISS');
      return originalJson(body);
    };

    next();
  };
};

export const invalidateCache = (pattern: string) => {
  const keys = Array.from(cacheService.keys());
  keys.forEach((key) => {
    if (key.includes(pattern)) {
      cacheService.delete(key);
    }
  });
};

export const invalidateCacheMiddleware = (entityType: string) => {
  return (_req: Request, res: Response, next: NextFunction) => {
    const originalJson = res.json.bind(res);
    const originalSend = res.send.bind(res);

    res.json = function (body: unknown) {
      invalidateCache(`/api/${entityType}`);
      invalidateCache('/api/orders');
      return originalJson(body);
    };

    res.send = function (body: unknown) {
      invalidateCache(`/api/${entityType}`);
      invalidateCache('/api/orders');
      return originalSend(body);
    };

    next();
  };
};
