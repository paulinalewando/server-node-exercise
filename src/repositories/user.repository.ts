import { User, Organization } from '../models';
import { UserCreationAttributes } from '../models/User';

export class UserRepository {
  async findAll(offset: number, limit: number): Promise<{ rows: User[]; count: number }> {
    return await User.findAndCountAll({
      offset,
      limit,
      order: [['id', 'ASC']],
    });
  }

  async findById(id: number): Promise<User | null> {
    return await User.findByPk(id);
  }

  async findByEmail(email: string): Promise<User | null> {
    return await User.findOne({ where: { email } });
  }

  async create(data: UserCreationAttributes): Promise<User> {
    return await User.create(data);
  }

  async update(id: number, data: Partial<UserCreationAttributes>): Promise<User | null> {
    const user = await this.findById(id);
    if (!user) {
      return null;
    }
    await user.update(data);
    return user;
  }

  async delete(id: number): Promise<boolean> {
    const result = await User.destroy({ where: { id } });
    return result > 0;
  }

  async count(): Promise<number> {
    return await User.count();
  }

  async organizationExists(organizationId: number): Promise<boolean> {
    const org = await Organization.findByPk(organizationId);
    return org !== null;
  }
}

