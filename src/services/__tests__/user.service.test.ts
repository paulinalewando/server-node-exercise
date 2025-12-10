import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UserService } from '../user.service';
import { UserRepository } from '../../repositories/user.repository';
import { User } from '../../models';
import { ValidationError } from '../../utils/errors';

vi.mock('../../repositories/user.repository');
vi.mock('../../config/logger', () => ({
  default: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn(),
  },
}));

describe('UserService', () => {
  let service: UserService;
  let repository: UserRepository;

  beforeEach(() => {
    repository = new UserRepository();
    service = new UserService(repository);
  });

  describe('create', () => {
    it('should create a user with valid data', async () => {
      const dto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        organizationId: 1,
        dateCreated: '2020-01-01T00:00:00.000Z',
      };

      const mockUser = {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        organizationId: 1,
        dateCreated: new Date('2020-01-01'),
      } as User;

      vi.spyOn(repository, 'findByEmail').mockResolvedValue(null);
      vi.spyOn(repository, 'organizationExists').mockResolvedValue(true);
      vi.spyOn(repository, 'create').mockResolvedValue(mockUser);

      const result = await service.create(dto);

      expect(result.firstName).toBe('John');
      expect(result.lastName).toBe('Doe');
      expect(result.email).toBe('john@example.com');
    });

    it('should throw ValidationError if firstName is empty', async () => {
      const dto = {
        firstName: '',
        lastName: 'Doe',
        email: 'john@example.com',
        organizationId: 1,
        dateCreated: '2020-01-01T00:00:00.000Z',
      };

      await expect(service.create(dto)).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError if lastName is empty', async () => {
      const dto = {
        firstName: 'John',
        lastName: '',
        email: 'john@example.com',
        organizationId: 1,
        dateCreated: '2020-01-01T00:00:00.000Z',
      };

      await expect(service.create(dto)).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError if email already exists', async () => {
      const dto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        organizationId: 1,
        dateCreated: '2020-01-01T00:00:00.000Z',
      };

      const existingUser = { id: 1, email: 'john@example.com' } as User;
      vi.spyOn(repository, 'findByEmail').mockResolvedValue(existingUser);

      await expect(service.create(dto)).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError if organizationId is invalid', async () => {
      const dto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        organizationId: 999,
        dateCreated: '2020-01-01T00:00:00.000Z',
      };

      vi.spyOn(repository, 'findByEmail').mockResolvedValue(null);
      vi.spyOn(repository, 'organizationExists').mockResolvedValue(false);

      await expect(service.create(dto)).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError if dateCreated is in the future', async () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);

      const dto = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        organizationId: 1,
        dateCreated: futureDate.toISOString(),
      };

      vi.spyOn(repository, 'findByEmail').mockResolvedValue(null);
      vi.spyOn(repository, 'organizationExists').mockResolvedValue(true);

      await expect(service.create(dto)).rejects.toThrow(ValidationError);
    });
  });

  describe('update', () => {
    it('should update a user with valid data', async () => {
      const dto = {
        firstName: 'Jane',
      };

      const mockUser = {
        id: 1,
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'john@example.com',
        organizationId: 1,
        dateCreated: new Date('2020-01-01'),
      } as User;

      vi.spyOn(repository, 'update').mockResolvedValue(mockUser);

      const result = await service.update(1, dto);

      expect(result?.firstName).toBe('Jane');
    });

    it('should throw ValidationError if firstName is whitespace', async () => {
      const dto = {
        firstName: '   ',
      };

      await expect(service.update(1, dto)).rejects.toThrow(ValidationError);
    });
  });

  describe('getAll', () => {
    it('should return paginated users', async () => {
      const mockUsers = [
        {
          id: 1,
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
          organizationId: 1,
          dateCreated: new Date('2020-01-01'),
        },
      ] as User[];

      vi.spyOn(repository, 'findAll').mockResolvedValue({
        rows: mockUsers,
        count: 1,
      });

      const result = await service.getAll(1, 10);

      expect(result.data.length).toBe(1);
      expect(result.pagination.total).toBe(1);
    });
  });
});

