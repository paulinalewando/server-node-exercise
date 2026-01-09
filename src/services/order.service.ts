import { OrderRepository } from '../repositories/order.repository';
import {
  CreateOrderDTO,
  UpdateOrderDTO,
  OrderDTO,
  OrderWithRelationsDTO,
  OrderMapper,
} from '../dtos/order.dto';
import { PaginatedResponse, createPaginatedResponse } from '../dtos/pagination.dto';
import { ValidationError } from '../utils/errors';
import logger from '../config/logger';

export class OrderService {
  constructor(private repository: OrderRepository) {}

  async getAll(page: number = 1, limit: number = 10): Promise<PaginatedResponse<OrderDTO>> {
    const offset = (page - 1) * limit;
    const { rows, count } = await this.repository.findAll(offset, limit);
    const dtos = OrderMapper.toDTOList(rows);
    return createPaginatedResponse(dtos, count, page, limit);
  }

  async getById(id: number): Promise<OrderDTO | null> {
    const order = await this.repository.findById(id);
    return order ? OrderMapper.toDTO(order) : null;
  }

  async getByIdWithRelations(id: number): Promise<OrderWithRelationsDTO | null> {
    const order = await this.repository.findByIdWithRelations(id);
    return order ? OrderMapper.toDTOWithRelations(order) : null;
  }

  async create(dto: CreateOrderDTO): Promise<OrderDTO> {
    await this.validateCreateDTO(dto);

    const data = OrderMapper.fromCreateDTO(dto);
    const order = await this.repository.create(data);

    logger.info(`Order created: id=${order.id}, totalAmount=${order.totalAmount}`);

    return OrderMapper.toDTO(order);
  }

  async createBulk(dto: CreateOrderDTO[]): Promise<OrderDTO[]> {
    await this.validateCreateBulkDTO(dto);

    const orders = await this.repository.createBulk(
      dto.map((order) => OrderMapper.fromCreateDTO(order))
    );
    return orders.map((order) => OrderMapper.toDTO(order));
  }

  async update(id: number, dto: UpdateOrderDTO): Promise<OrderDTO | null> {
    await this.validateUpdateDTO(dto);

    const data = OrderMapper.fromUpdateDTO(dto);
    const order = await this.repository.update(id, data);

    if (order) {
      logger.info(`Order updated: id=${order.id}`);
    }

    return order ? OrderMapper.toDTO(order) : null;
  }

  async delete(id: number): Promise<boolean> {
    const deleted = await this.repository.delete(id);

    if (deleted) {
      logger.info(`Order deleted: id=${id}`);
    }

    return deleted;
  }

  private async validateCreateDTO(dto: CreateOrderDTO): Promise<void> {
    if (dto.totalAmount <= 0) {
      throw new ValidationError('Order totalAmount must be greater than 0');
    }

    // Validate userId references valid user
    const userExists = await this.repository.userExists(dto.userId);
    if (!userExists) {
      throw new ValidationError('userId must reference a valid user');
    }

    // Validate organizationId references valid organization
    const orgExists = await this.repository.organizationExists(dto.organizationId);
    if (!orgExists) {
      throw new ValidationError('organizationId must reference a valid organization');
    }

    const orderDate = new Date(dto.orderDate);
    if (isNaN(orderDate.getTime())) {
      throw new ValidationError('Invalid orderDate format');
    }

    if (orderDate >= new Date()) {
      throw new ValidationError('orderDate must occur before the current timestamp');
    }
  }

  private async validateCreateBulkDTO(dto: CreateOrderDTO[]): Promise<void> {
    const totalCost = dto.reduce((acc, order) => acc + order.totalAmount, 0);
    if (totalCost > 100000) {
      throw new ValidationError('Total cost of orders cannot exceed 100000');
    }

    const orgId = dto[0].organizationId;

    for (const order of dto) {
      if (order.organizationId !== orgId) {
        throw new ValidationError('All orders must belong to the same organization');
      }

      const user = await this.repository.findById(order.userId);
      if (!user) {
        throw new ValidationError('User not found');
      }

      if (user.organizationId !== orgId) {
        throw new ValidationError('User must belong to the same organization as the orders');
      }

      await this.validateCreateDTO(order);
    }
  }

  private async validateUpdateDTO(dto: UpdateOrderDTO): Promise<void> {
    if (dto.totalAmount !== undefined && dto.totalAmount <= 0) {
      throw new ValidationError('Order totalAmount must be greater than 0');
    }

    if (dto.userId !== undefined) {
      const userExists = await this.repository.userExists(dto.userId);
      if (!userExists) {
        throw new ValidationError('userId must reference a valid user');
      }
    }

    if (dto.organizationId !== undefined) {
      const orgExists = await this.repository.organizationExists(dto.organizationId);
      if (!orgExists) {
        throw new ValidationError('organizationId must reference a valid organization');
      }
    }

    if (dto.orderDate !== undefined) {
      const orderDate = new Date(dto.orderDate);
      if (isNaN(orderDate.getTime())) {
        throw new ValidationError('Invalid orderDate format');
      }

      if (orderDate >= new Date()) {
        throw new ValidationError('orderDate must occur before the current timestamp');
      }
    }
  }
}
