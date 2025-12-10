import { Request, Response, NextFunction } from 'express';
import { config } from '../config/env';
import logger from '../config/logger';

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitStore = new Map<number, RateLimitEntry>();

setInterval(() => {
  const now = Date.now();
  for (const [orgId, entry] of rateLimitStore.entries()) {
    if (entry.resetTime < now) {
      rateLimitStore.delete(orgId);
    }
  }
}, 60000);

export const organizationRateLimiter = () => {
  return (req: Request, res: Response, next: NextFunction) => {
    const organizationId = extractOrganizationId(req);

    if (!organizationId) {
      return next();
    }

    const now = Date.now();
    const windowMs = config.rateLimit.windowMs;
    const maxRequests = config.rateLimit.maxRequests;

    let entry = rateLimitStore.get(organizationId);

    if (!entry || entry.resetTime < now) {
      entry = {
        count: 1,
        resetTime: now + windowMs,
      };
      rateLimitStore.set(organizationId, entry);
      return next();
    }

    if (entry.count >= maxRequests) {
      logger.warn(`Rate limit exceeded for organization ${organizationId}`);
      return res.status(429).json({
        error: 'Too Many Requests',
        message: `Rate limit exceeded. Maximum ${maxRequests} requests per ${windowMs / 1000} seconds.`,
        retryAfter: Math.ceil((entry.resetTime - now) / 1000),
      });
    }

    entry.count++;
    return next();
  };
};

function extractOrganizationId(req: Request): number | null {
  const headerOrgId = req.headers['x-organization-id'];
  if (headerOrgId) {
    return parseInt(headerOrgId as string, 10);
  }

  if (req.body && req.body.organizationId) {
    return req.body.organizationId;
  }

  if (req.query.organizationId) {
    return parseInt(req.query.organizationId as string, 10);
  }

  return null;
}
