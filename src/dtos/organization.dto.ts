import { Organization } from '../models';

export interface OrganizationDTO {
  id: number;
  name: string;
  industry: string;
  dateFounded: string;
}

export interface CreateOrganizationDTO {
  name: string;
  industry: string;
  dateFounded: string;
}

export interface UpdateOrganizationDTO {
  name?: string;
  industry?: string;
  dateFounded?: string;
}

export class OrganizationMapper {
  static toDTO(organization: Organization): OrganizationDTO {
    return {
      id: organization.id,
      name: organization.name,
      industry: organization.industry,
      dateFounded: organization.dateFounded.toISOString(),
    };
  }

  static toDTOList(organizations: Organization[]): OrganizationDTO[] {
    return organizations.map((org) => this.toDTO(org));
  }

  static fromCreateDTO(dto: CreateOrganizationDTO) {
    return {
      name: dto.name,
      industry: dto.industry,
      dateFounded: new Date(dto.dateFounded),
    };
  }

  static fromUpdateDTO(dto: UpdateOrganizationDTO) {
    const update: Partial<{
      name: string;
      industry: string;
      dateFounded: Date;
    }> = {};

    if (dto.name !== undefined) update.name = dto.name;
    if (dto.industry !== undefined) update.industry = dto.industry;
    if (dto.dateFounded !== undefined) update.dateFounded = new Date(dto.dateFounded);

    return update;
  }
}

