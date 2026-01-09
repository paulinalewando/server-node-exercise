import { Request, Response, NextFunction } from 'express';
import { OrderService } from '../services/order.service';
import { CreateOrderDTO, UpdateOrderDTO } from '../dtos/order.dto';
import { NotFoundError } from '../utils/errors';
import logger from '../config/logger';

export class OrderController {
  constructor(private service: OrderService) {}

  getAll = async (req: Request, res: Response, next: NextFunction) => {
    try {
      logger.debug('Request headers:', req.headers);

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const result = await this.service.getAll(page, limit);
      res.json(result);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      logger.debug('Request headers:', req.headers);

      const id = parseInt(req.params.id);
      const order = await this.service.getByIdWithRelations(id);

      if (!order) {
        throw new NotFoundError(`Order with id ${id} not found`);
      }

      res.json(order);
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      logger.debug('Request headers:', req.headers);

      const dto: CreateOrderDTO = req.body;
      const order = await this.service.create(dto);

      res.status(201).json(order);
    } catch (error) {
      next(error);
    }
  };

  createBulk = async (req: Request, res: Response, next: NextFunction) => {
    try {
      logger.debug('Request headers:', req.headers);

      const dto: CreateOrderDTO[] = req.body;
      const orders = await this.service.createBulk(dto);

      res.status(201).json(orders);
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      logger.debug('Request headers:', req.headers);

      const id = parseInt(req.params.id);
      const dto: UpdateOrderDTO = req.body;
      const order = await this.service.update(id, dto);

      if (!order) {
        throw new NotFoundError(`Order with id ${id} not found`);
      }

      res.json(order);
    } catch (error) {
      next(error);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      logger.debug('Request headers:', req.headers);

      const id = parseInt(req.params.id);
      const deleted = await this.service.delete(id);

      if (!deleted) {
        throw new NotFoundError(`Order with id ${id} not found`);
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
