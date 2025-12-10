import { Organization } from '../models';
import { OrganizationCreationAttributes } from '../models/Organization';

export class OrganizationRepository {
  async findAll(offset: number, limit: number): Promise<{ rows: Organization[]; count: number }> {
    return await Organization.findAndCountAll({
      offset,
      limit,
      order: [['id', 'ASC']],
    });
  }

  async findById(id: number): Promise<Organization | null> {
    return await Organization.findByPk(id);
  }

  async create(data: OrganizationCreationAttributes): Promise<Organization> {
    return await Organization.create(data);
  }

  async update(id: number, data: Partial<OrganizationCreationAttributes>): Promise<Organization | null> {
    const organization = await this.findById(id);
    if (!organization) {
      return null;
    }
    await organization.update(data);
    return organization;
  }

  async delete(id: number): Promise<boolean> {
    const result = await Organization.destroy({ where: { id } });
    return result > 0;
  }

  async count(): Promise<number> {
    return await Organization.count();
  }
}

