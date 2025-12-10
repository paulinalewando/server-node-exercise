import { Request, Response, NextFunction } from 'express';
import { OrganizationService } from '../services/organization.service';
import { CreateOrganizationDTO, UpdateOrganizationDTO } from '../dtos/organization.dto';
import { NotFoundError } from '../utils/errors';
import logger from '../config/logger';

export class OrganizationController {
  constructor(private service: OrganizationService) {}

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
      const organization = await this.service.getById(id);

      if (!organization) {
        throw new NotFoundError(`Organization with id ${id} not found`);
      }

      res.json(organization);
    } catch (error) {
      next(error);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      logger.debug('Request headers:', req.headers);
      
      const dto: CreateOrganizationDTO = req.body;
      const organization = await this.service.create(dto);

      res.status(201).json(organization);
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      logger.debug('Request headers:', req.headers);
      
      const id = parseInt(req.params.id);
      const dto: UpdateOrganizationDTO = req.body;
      const organization = await this.service.update(id, dto);

      if (!organization) {
        throw new NotFoundError(`Organization with id ${id} not found`);
      }

      res.json(organization);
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
        throw new NotFoundError(`Organization with id ${id} not found`);
      }

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}

