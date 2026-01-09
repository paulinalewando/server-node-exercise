import { Router } from 'express';
import { OrderController } from '../controllers/order.controller';
import { OrderService } from '../services/order.service';
import { OrderRepository } from '../repositories/order.repository';
import {
  serverCacheMiddleware,
  etagCacheMiddleware,
  invalidateCacheMiddleware,
} from '../middleware/cache.middleware';

const router = Router();
const repository = new OrderRepository();
const service = new OrderService(repository);
const controller = new OrderController(service);

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Get all orders
 *     tags: [Orders]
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
 *         description: List of orders
 */
router.get('/', serverCacheMiddleware(), etagCacheMiddleware(), controller.getAll);

/**
 * @swagger
 * /api/orders/{id}:
 *   get:
 *     summary: Get order by ID with user and organization details
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order details with user and organization
 *       304:
 *         description: Not Modified (ETag match)
 *       404:
 *         description: Order not found
 */
router.get('/:id', serverCacheMiddleware(), etagCacheMiddleware(), controller.getById);

/**
 * @swagger
 * /api/orders:
 *   post:
 *     summary: Create a new order
 *     tags: [Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - orderDate
 *               - totalAmount
 *               - userId
 *               - organizationId
 *             properties:
 *               orderDate:
 *                 type: string
 *                 format: date-time
 *               totalAmount:
 *                 type: number
 *               userId:
 *                 type: integer
 *               organizationId:
 *                 type: integer
 *     responses:
 *       201:
 *         description: Order created
 *       400:
 *         description: Validation error
 */
router.post('/', invalidateCacheMiddleware('orders'), controller.create);

/**
 * @swagger
 * /api/orders/bulk:
 *   post:
 *     summary: Create multiple orders
 *     tags: [Orders]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: array
 *             items:
 *               type: object
 *               required:
 *                 - orderDate
 *                 - totalAmount
 *                 - userId
 *                 - organizationId
 *               properties:
 *                 orderDate:
 *                   type: string
 *                   format: date-time
 *                 totalAmount:
 *                   type: number
 *                 userId:
 *                   type: integer
 *                 organizationId:
 *                   type: integer
 *     responses:
 *       201:
 *         description: Orders created
 *       400:
 *         description: Validation error
 */
router.post('/bulk', invalidateCacheMiddleware('orders'), controller.createBulk);

/**
 * @swagger
 * /api/orders/{id}:
 *   put:
 *     summary: Update an order
 *     tags: [Orders]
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
 *         description: Order updated
 *       404:
 *         description: Order not found
 */
router.put('/:id', invalidateCacheMiddleware('orders'), controller.update);

/**
 * @swagger
 * /api/orders/{id}:
 *   delete:
 *     summary: Delete an order
 *     tags: [Orders]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       204:
 *         description: Order deleted
 *       404:
 *         description: Order not found
 */
router.delete('/:id', invalidateCacheMiddleware('orders'), controller.delete);

export default router;
