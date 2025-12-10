import { OrganizationRepository } from '../repositories/organization.repository';
import {
  CreateOrganizationDTO,
  UpdateOrganizationDTO,
  OrganizationDTO,
  OrganizationMapper,
} from '../dtos/organization.dto';
import { PaginatedResponse, createPaginatedResponse } from '../dtos/pagination.dto';
import { ValidationError } from '../utils/errors';
import logger from '../config/logger';

export class OrganizationService {
  constructor(private repository: OrganizationRepository) {}

  async getAll(page: number = 1, limit: number = 10): Promise<PaginatedResponse<OrganizationDTO>> {
    const offset = (page - 1) * limit;
    const { rows, count } = await this.repository.findAll(offset, limit);
    const dtos = OrganizationMapper.toDTOList(rows);
    return createPaginatedResponse(dtos, count, page, limit);
  }

  async getById(id: number): Promise<OrganizationDTO | null> {
    const organization = await this.repository.findById(id);
    return organization ? OrganizationMapper.toDTO(organization) : null;
  }

  async create(dto: CreateOrganizationDTO): Promise<OrganizationDTO> {
    this.validateCreateDTO(dto);

    const data = OrganizationMapper.fromCreateDTO(dto);
    const organization = await this.repository.create(data);
    
    logger.info(`Organization created: id=${organization.id}, name=${organization.name}`);
    
    return OrganizationMapper.toDTO(organization);
  }

  async update(id: number, dto: UpdateOrganizationDTO): Promise<OrganizationDTO | null> {
    this.validateUpdateDTO(dto);

    const data = OrganizationMapper.fromUpdateDTO(dto);
    const organization = await this.repository.update(id, data);
    
    if (organization) {
      logger.info(`Organization updated: id=${organization.id}`);
    }
    
    return organization ? OrganizationMapper.toDTO(organization) : null;
  }

  async delete(id: number): Promise<boolean> {
    const deleted = await this.repository.delete(id);
    
    if (deleted) {
      logger.info(`Organization deleted: id=${id}`);
    }
    
    return deleted;
  }

  private validateCreateDTO(dto: CreateOrganizationDTO): void {
    if (!dto.name || dto.name.trim() === '') {
      throw new ValidationError('Organization name must not be null or whitespace');
    }

    if (!dto.industry || dto.industry.trim() === '') {
      throw new ValidationError('Organization industry must not be null or whitespace');
    }

    const dateFounded = new Date(dto.dateFounded);
    if (isNaN(dateFounded.getTime())) {
      throw new ValidationError('Invalid dateFounded format');
    }

    if (dateFounded >= new Date()) {
      throw new ValidationError('dateFounded must occur before the current timestamp');
    }
  }

  private validateUpdateDTO(dto: UpdateOrganizationDTO): void {
    if (dto.name !== undefined && dto.name.trim() === '') {
      throw new ValidationError('Organization name must not be whitespace');
    }

    if (dto.industry !== undefined && dto.industry.trim() === '') {
      throw new ValidationError('Organization industry must not be whitespace');
    }

    if (dto.dateFounded !== undefined) {
      const dateFounded = new Date(dto.dateFounded);
      if (isNaN(dateFounded.getTime())) {
        throw new ValidationError('Invalid dateFounded format');
      }

      if (dateFounded >= new Date()) {
        throw new ValidationError('dateFounded must occur before the current timestamp');
      }
    }
  }
}

