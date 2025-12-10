import { User } from '../models';

export interface UserDTO {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  organizationId: number;
  dateCreated: string;
}

export interface CreateUserDTO {
  firstName: string;
  lastName: string;
  email: string;
  organizationId: number;
  dateCreated: string;
}

export interface UpdateUserDTO {
  firstName?: string;
  lastName?: string;
  email?: string;
  organizationId?: number;
  dateCreated?: string;
}

export class UserMapper {
  static toDTO(user: User): UserDTO {
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      organizationId: user.organizationId,
      dateCreated: user.dateCreated.toISOString(),
    };
  }

  static toDTOList(users: User[]): UserDTO[] {
    return users.map((user) => this.toDTO(user));
  }

  static fromCreateDTO(dto: CreateUserDTO) {
    return {
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      organizationId: dto.organizationId,
      dateCreated: new Date(dto.dateCreated),
    };
  }

  static fromUpdateDTO(dto: UpdateUserDTO) {
    const update: Partial<{
      firstName: string;
      lastName: string;
      email: string;
      organizationId: number;
      dateCreated: Date;
    }> = {};

    if (dto.firstName !== undefined) update.firstName = dto.firstName;
    if (dto.lastName !== undefined) update.lastName = dto.lastName;
    if (dto.email !== undefined) update.email = dto.email;
    if (dto.organizationId !== undefined) update.organizationId = dto.organizationId;
    if (dto.dateCreated !== undefined) update.dateCreated = new Date(dto.dateCreated);

    return update;
  }
}

