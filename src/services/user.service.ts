import { UserRepository } from '../repositories/user.repository';
import { CreateUserDTO, UpdateUserDTO, UserDTO, UserMapper } from '../dtos/user.dto';
import { PaginatedResponse, createPaginatedResponse } from '../dtos/pagination.dto';
import { ValidationError } from '../utils/errors';
import logger from '../config/logger';

export class UserService {
  constructor(private repository: UserRepository) {}

  async getAll(page: number = 1, limit: number = 10): Promise<PaginatedResponse<UserDTO>> {
    const offset = (page - 1) * limit;
    const { rows, count } = await this.repository.findAll(offset, limit);
    const dtos = UserMapper.toDTOList(rows);
    return createPaginatedResponse(dtos, count, page, limit);
  }

  async getById(id: number): Promise<UserDTO | null> {
    const user = await this.repository.findById(id);
    return user ? UserMapper.toDTO(user) : null;
  }

  async create(dto: CreateUserDTO): Promise<UserDTO> {
    await this.validateCreateDTO(dto);

    const data = UserMapper.fromCreateDTO(dto);
    const user = await this.repository.create(data);
    
    logger.info(`User created: id=${user.id}, email=${user.email}`);
    
    return UserMapper.toDTO(user);
  }

  async update(id: number, dto: UpdateUserDTO): Promise<UserDTO | null> {
    await this.validateUpdateDTO(dto);

    const data = UserMapper.fromUpdateDTO(dto);
    const user = await this.repository.update(id, data);
    
    if (user) {
      logger.info(`User updated: id=${user.id}`);
    }
    
    return user ? UserMapper.toDTO(user) : null;
  }

  async delete(id: number): Promise<boolean> {
    const deleted = await this.repository.delete(id);
    
    if (deleted) {
      logger.info(`User deleted: id=${id}`);
    }
    
    return deleted;
  }

  private async validateCreateDTO(dto: CreateUserDTO): Promise<void> {
    if (!dto.firstName || dto.firstName.trim() === '') {
      throw new ValidationError('User firstName must not be null or whitespace');
    }

    if (!dto.lastName || dto.lastName.trim() === '') {
      throw new ValidationError('User lastName must not be null or whitespace');
    }

    if (!dto.email || dto.email.trim() === '') {
      throw new ValidationError('User email must not be null or whitespace');
    }

    // Check if email already exists
    const existingUser = await this.repository.findByEmail(dto.email);
    if (existingUser) {
      throw new ValidationError('User with this email already exists');
    }

    // Validate organizationId references valid organization
    const orgExists = await this.repository.organizationExists(dto.organizationId);
    if (!orgExists) {
      throw new ValidationError('organizationId must reference a valid organization');
    }

    const dateCreated = new Date(dto.dateCreated);
    if (isNaN(dateCreated.getTime())) {
      throw new ValidationError('Invalid dateCreated format');
    }

    if (dateCreated >= new Date()) {
      throw new ValidationError('dateCreated must occur before the current timestamp');
    }
  }

  private async validateUpdateDTO(dto: UpdateUserDTO): Promise<void> {
    if (dto.firstName !== undefined && dto.firstName.trim() === '') {
      throw new ValidationError('User firstName must not be whitespace');
    }

    if (dto.lastName !== undefined && dto.lastName.trim() === '') {
      throw new ValidationError('User lastName must not be whitespace');
    }

    if (dto.email !== undefined && dto.email.trim() === '') {
      throw new ValidationError('User email must not be whitespace');
    }

    if (dto.organizationId !== undefined) {
      const orgExists = await this.repository.organizationExists(dto.organizationId);
      if (!orgExists) {
        throw new ValidationError('organizationId must reference a valid organization');
      }
    }

    if (dto.dateCreated !== undefined) {
      const dateCreated = new Date(dto.dateCreated);
      if (isNaN(dateCreated.getTime())) {
        throw new ValidationError('Invalid dateCreated format');
      }

      if (dateCreated >= new Date()) {
        throw new ValidationError('dateCreated must occur before the current timestamp');
      }
    }
  }
}

