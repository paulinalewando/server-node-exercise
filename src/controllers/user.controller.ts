import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import { CreateUserDTO, UpdateUserDTO } from '../dtos/user.dto';
import { NotFoundError } from '../utils/errors';
import logger from '../config/logger';

export class UserController {
  constructor(private service: UserService) {}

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
      const user = await this.service.getById(id);

      if (!user) {
        throw new NotFoundError(`User with id ${id} not found`);
      }

      res.json(user);
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      logger.debug('Request headers:', req.headers);
      
      const dto: CreateUserDTO = req.body;
      const user = await this.service.create(dto);

      res.status(201).json(user);
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      logger.debug('Request headers:', req.headers);
      
      const id = parseInt(req.params.id);
      const dto: UpdateUserDTO = req.body;
      const user = await this.service.update(id, dto);

      if (!user) {
        throw new NotFoundError(`User with id ${id} not found`);
      }

      res.json(user);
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
        throw new NotFoundError(`User with id ${id} not found`);
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}

