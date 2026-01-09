import { sequelize } from '../config/database';
import { Order, User, Organization } from '../models';
import { OrderCreationAttributes } from '../models/Order';

export class OrderRepository {
  async findAll(offset: number, limit: number): Promise<{ rows: Order[]; count: number }> {
    return await Order.findAndCountAll({
      offset,
      limit,
      order: [['id', 'ASC']],
    });
  }

  async findById(id: number): Promise<Order | null> {
    return await Order.findByPk(id);
  }

  async findByIdWithRelations(id: number): Promise<Order | null> {
    return await Order.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
        },
        {
          model: Organization,
          as: 'organization',
        },
      ],
    });
  }

  async create(data: OrderCreationAttributes): Promise<Order> {
    return await Order.create(data);
  }

  async createBulk(data: OrderCreationAttributes[]): Promise<Order[]> {
    const trx = await sequelize.transaction();
    try {
      const orders = await Order.bulkCreate(data, { transaction: trx });
      await trx.commit();
      return orders;
    } catch (error) {
      await trx.rollback();
      throw error;
    }
  }

  async update(id: number, data: Partial<OrderCreationAttributes>): Promise<Order | null> {
    const trx = await sequelize.transaction();

    const order = await Order.findOne({ where: { id }, transaction: trx });
    if (!order) {
      return null;
    }
    await order.update(data, { transaction: trx });
    await trx.commit();
    return order;
  }

  async delete(id: number): Promise<boolean> {
    const result = await Order.destroy({ where: { id } });
    return result > 0;
  }

  async count(): Promise<number> {
    return await Order.count();
  }

  async userExists(userId: number): Promise<boolean> {
    const user = await User.findByPk(userId);
    return user !== null;
  }

  async organizationExists(organizationId: number): Promise<boolean> {
    const org = await Organization.findByPk(organizationId);
    return org !== null;
  }
}
