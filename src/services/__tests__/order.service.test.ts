import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OrderService } from '../order.service';
import { OrderRepository } from '../../repositories/order.repository';
import { Order } from '../../models';
import { ValidationError } from '../../utils/errors';

vi.mock('../../repositories/order.repository');
vi.mock('../../config/logger', () => ({
  default: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn(),
  },
}));

describe('OrderService', () => {
  let service: OrderService;
  let repository: OrderRepository;

  beforeEach(() => {
    repository = new OrderRepository();
    service = new OrderService(repository);
  });

  describe('create', () => {
    it('should create an order with valid data', async () => {
      const dto = {
        orderDate: '2023-01-01T00:00:00.000Z',
        totalAmount: 100.50,
        userId: 1,
        organizationId: 1,
      };

      const mockOrder = {
        id: 1,
        orderDate: new Date('2023-01-01'),
        totalAmount: 100.50,
        userId: 1,
        organizationId: 1,
      } as Order;

      vi.spyOn(repository, 'userExists').mockResolvedValue(true);
      vi.spyOn(repository, 'organizationExists').mockResolvedValue(true);
      vi.spyOn(repository, 'create').mockResolvedValue(mockOrder);

      const result = await service.create(dto);

      expect(result.totalAmount).toBe(100.50);
      expect(result.userId).toBe(1);
    });

    it('should throw ValidationError if totalAmount is zero', async () => {
      const dto = {
        orderDate: '2023-01-01T00:00:00.000Z',
        totalAmount: 0,
        userId: 1,
        organizationId: 1,
      };

      await expect(service.create(dto)).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError if totalAmount is negative', async () => {
      const dto = {
        orderDate: '2023-01-01T00:00:00.000Z',
        totalAmount: -10,
        userId: 1,
        organizationId: 1,
      };

      await expect(service.create(dto)).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError if userId is invalid', async () => {
      const dto = {
        orderDate: '2023-01-01T00:00:00.000Z',
        totalAmount: 100,
        userId: 999,
        organizationId: 1,
      };

      vi.spyOn(repository, 'userExists').mockResolvedValue(false);

      await expect(service.create(dto)).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError if organizationId is invalid', async () => {
      const dto = {
        orderDate: '2023-01-01T00:00:00.000Z',
        totalAmount: 100,
        userId: 1,
        organizationId: 999,
      };

      vi.spyOn(repository, 'userExists').mockResolvedValue(true);
      vi.spyOn(repository, 'organizationExists').mockResolvedValue(false);

      await expect(service.create(dto)).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError if orderDate is in the future', async () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);

      const dto = {
        orderDate: futureDate.toISOString(),
        totalAmount: 100,
        userId: 1,
        organizationId: 1,
      };

      vi.spyOn(repository, 'userExists').mockResolvedValue(true);
      vi.spyOn(repository, 'organizationExists').mockResolvedValue(true);

      await expect(service.create(dto)).rejects.toThrow(ValidationError);
    });
  });

  describe('update', () => {
    it('should update an order with valid data', async () => {
      const dto = {
        totalAmount: 200,
      };

      const mockOrder = {
        id: 1,
        orderDate: new Date('2023-01-01'),
        totalAmount: 200,
        userId: 1,
        organizationId: 1,
      } as Order;

      vi.spyOn(repository, 'update').mockResolvedValue(mockOrder);

      const result = await service.update(1, dto);

      expect(result?.totalAmount).toBe(200);
    });

    it('should throw ValidationError if totalAmount is zero', async () => {
      const dto = {
        totalAmount: 0,
      };

      await expect(service.update(1, dto)).rejects.toThrow(ValidationError);
    });
  });

  describe('getAll', () => {
    it('should return paginated orders', async () => {
      const mockOrders = [
        {
          id: 1,
          orderDate: new Date('2023-01-01'),
          totalAmount: 100,
          userId: 1,
          organizationId: 1,
        },
      ] as Order[];

      vi.spyOn(repository, 'findAll').mockResolvedValue({
        rows: mockOrders,
        count: 1,
      });

      const result = await service.getAll(1, 10);

      expect(result.data.length).toBe(1);
      expect(result.pagination.total).toBe(1);
    });
  });
});

