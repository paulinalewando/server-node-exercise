import { describe, it, expect, vi, beforeEach } from 'vitest';
import { OrganizationService } from '../organization.service';
import { OrganizationRepository } from '../../repositories/organization.repository';
import { Organization } from '../../models';
import { ValidationError } from '../../utils/errors';

vi.mock('../../repositories/organization.repository');
vi.mock('../../config/logger', () => ({
  default: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn(),
  },
}));

describe('OrganizationService', () => {
  let service: OrganizationService;
  let repository: OrganizationRepository;

  beforeEach(() => {
    repository = new OrganizationRepository();
    service = new OrganizationService(repository);
  });

  describe('create', () => {
    it('should create an organization with valid data', async () => {
      const dto = {
        name: 'Test Org',
        industry: 'Technology',
        dateFounded: '2020-01-01T00:00:00.000Z',
      };

      const mockOrg = {
        id: 1,
        name: 'Test Org',
        industry: 'Technology',
        dateFounded: new Date('2020-01-01'),
      } as Organization;

      vi.spyOn(repository, 'create').mockResolvedValue(mockOrg);

      const result = await service.create(dto);

      expect(result.name).toBe('Test Org');
      expect(result.industry).toBe('Technology');
    });

    it('should throw ValidationError if name is empty', async () => {
      const dto = {
        name: '',
        industry: 'Technology',
        dateFounded: '2020-01-01T00:00:00.000Z',
      };

      await expect(service.create(dto)).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError if name is whitespace', async () => {
      const dto = {
        name: '   ',
        industry: 'Technology',
        dateFounded: '2020-01-01T00:00:00.000Z',
      };

      await expect(service.create(dto)).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError if industry is empty', async () => {
      const dto = {
        name: 'Test Org',
        industry: '',
        dateFounded: '2020-01-01T00:00:00.000Z',
      };

      await expect(service.create(dto)).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError if dateFounded is in the future', async () => {
      const futureDate = new Date();
      futureDate.setFullYear(futureDate.getFullYear() + 1);

      const dto = {
        name: 'Test Org',
        industry: 'Technology',
        dateFounded: futureDate.toISOString(),
      };

      await expect(service.create(dto)).rejects.toThrow(ValidationError);
    });

    it('should throw ValidationError if dateFounded is today', async () => {
      const dto = {
        name: 'Test Org',
        industry: 'Technology',
        dateFounded: new Date().toISOString(),
      };

      await expect(service.create(dto)).rejects.toThrow(ValidationError);
    });
  });

  describe('update', () => {
    it('should update an organization with valid data', async () => {
      const dto = {
        name: 'Updated Org',
      };

      const mockOrg = {
        id: 1,
        name: 'Updated Org',
        industry: 'Technology',
        dateFounded: new Date('2020-01-01'),
      } as Organization;

      vi.spyOn(repository, 'update').mockResolvedValue(mockOrg);

      const result = await service.update(1, dto);

      expect(result?.name).toBe('Updated Org');
    });

    it('should throw ValidationError if name is whitespace', async () => {
      const dto = {
        name: '   ',
      };

      await expect(service.update(1, dto)).rejects.toThrow(ValidationError);
    });

    it('should return null if organization not found', async () => {
      const dto = {
        name: 'Updated Org',
      };

      vi.spyOn(repository, 'update').mockResolvedValue(null);

      const result = await service.update(999, dto);

      expect(result).toBeNull();
    });
  });

  describe('getAll', () => {
    it('should return paginated organizations', async () => {
      const mockOrgs = [
        {
          id: 1,
          name: 'Org 1',
          industry: 'Tech',
          dateFounded: new Date('2020-01-01'),
        },
        {
          id: 2,
          name: 'Org 2',
          industry: 'Finance',
          dateFounded: new Date('2019-01-01'),
        },
      ] as Organization[];

      vi.spyOn(repository, 'findAll').mockResolvedValue({
        rows: mockOrgs,
        count: 2,
      });

      const result = await service.getAll(1, 10);

      expect(result.data.length).toBe(2);
      expect(result.pagination.total).toBe(2);
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.limit).toBe(10);
    });
  });

  describe('getById', () => {
    it('should return organization by id', async () => {
      const mockOrg = {
        id: 1,
        name: 'Test Org',
        industry: 'Technology',
        dateFounded: new Date('2020-01-01'),
      } as Organization;

      vi.spyOn(repository, 'findById').mockResolvedValue(mockOrg);

      const result = await service.getById(1);

      expect(result?.id).toBe(1);
      expect(result?.name).toBe('Test Org');
    });

    it('should return null if organization not found', async () => {
      vi.spyOn(repository, 'findById').mockResolvedValue(null);

      const result = await service.getById(999);

      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete an organization', async () => {
      vi.spyOn(repository, 'delete').mockResolvedValue(true);

      const result = await service.delete(1);

      expect(result).toBe(true);
    });

    it('should return false if organization not found', async () => {
      vi.spyOn(repository, 'delete').mockResolvedValue(false);

      const result = await service.delete(999);

      expect(result).toBe(false);
    });
  });
});

