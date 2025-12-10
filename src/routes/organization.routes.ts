import { Router } from 'express';
import { OrganizationController } from '../controllers/organization.controller';
import { OrganizationService } from '../services/organization.service';
import { OrganizationRepository } from '../repositories/organization.repository';
import {
  serverCacheMiddleware,
  clientCacheMiddleware,
  invalidateCacheMiddleware,
} from '../middleware/cache.middleware';

const router = Router();
const repository = new OrganizationRepository();
const service = new OrganizationService(repository);
const controller = new OrganizationController(service);

/**
 * @swagger
 * /api/organizations:
 *   get:
 *     summary: Get all organizations
 *     tags: [Organizations]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of organizations
 */
router.get(
  '/',
  serverCacheMiddleware(),
  clientCacheMiddleware(600), // 10 minutes
  controller.getAll
);

/**
 * @swagger
 * /api/organizations/{id}:
 *   get:
 *     summary: Get organization by ID
 *     tags: [Organizations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Organization details
 *       404:
 *         description: Organization not found
 */
router.get(
  '/:id',
  serverCacheMiddleware(),
  clientCacheMiddleware(600), // 10 minutes
  controller.getById
);

/**
 * @swagger
 * /api/organizations:
 *   post:
 *     summary: Create a new organization
 *     tags: [Organizations]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - industry
 *               - dateFounded
 *             properties:
 *               name:
 *                 type: string
 *               industry:
 *                 type: string
 *               dateFounded:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Organization created
 *       400:
 *         description: Validation error
 */
router.post('/', invalidateCacheMiddleware('organizations'), controller.create);

/**
 * @swagger
 * /api/organizations/{id}:
 *   put:
 *     summary: Update an organization
 *     tags: [Organizations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Organization updated
 *       404:
 *         description: Organization not found
 */
router.put('/:id', invalidateCacheMiddleware('organizations'), controller.update);

/**
 * @swagger
 * /api/organizations/{id}:
 *   delete:
 *     summary: Delete an organization
 *     tags: [Organizations]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Organization deleted
 *       404:
 *         description: Organization not found
 */
router.delete('/:id', invalidateCacheMiddleware('organizations'), controller.delete);

export default router;

