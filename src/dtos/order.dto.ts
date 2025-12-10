import { Order } from '../models';
import { UserMapper, UserDTO } from './user.dto';
import { OrganizationMapper, OrganizationDTO } from './organization.dto';

export interface OrderDTO {
  id: number;
  orderDate: string;
  totalAmount: number;
  userId: number;
  organizationId: number;
}

export interface OrderWithRelationsDTO extends OrderDTO {
  user: UserDTO;
  organization: OrganizationDTO;
}

export interface CreateOrderDTO {
  orderDate: string;
  totalAmount: number;
  userId: number;
  organizationId: number;
}

export interface UpdateOrderDTO {
  orderDate?: string;
  totalAmount?: number;
  userId?: number;
  organizationId?: number;
}

export class OrderMapper {
  static toDTO(order: Order): OrderDTO {
    return {
      id: order.id,
      orderDate: order.orderDate.toISOString(),
      totalAmount: Number(order.totalAmount),
      userId: order.userId,
      organizationId: order.organizationId,
    };
  }

  static toDTOWithRelations(order: Order): OrderWithRelationsDTO {
    if (!order.user || !order.organization) {
      throw new Error('Order must include user and organization relations');
    }

    return {
      ...this.toDTO(order),
      user: UserMapper.toDTO(order.user),
      organization: OrganizationMapper.toDTO(order.organization),
    };
  }

  static toDTOList(orders: Order[]): OrderDTO[] {
    return orders.map((order) => this.toDTO(order));
  }

  static fromCreateDTO(dto: CreateOrderDTO) {
    return {
      orderDate: new Date(dto.orderDate),
      totalAmount: dto.totalAmount,
      userId: dto.userId,
      organizationId: dto.organizationId,
    };
  }

  static fromUpdateDTO(dto: UpdateOrderDTO) {
    const update: Partial<{
      orderDate: Date;
      totalAmount: number;
      userId: number;
      organizationId: number;
    }> = {};

    if (dto.orderDate !== undefined) update.orderDate = new Date(dto.orderDate);
    if (dto.totalAmount !== undefined) update.totalAmount = dto.totalAmount;
    if (dto.userId !== undefined) update.userId = dto.userId;
    if (dto.organizationId !== undefined) update.organizationId = dto.organizationId;

    return update;
  }
}

