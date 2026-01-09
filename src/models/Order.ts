import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import type { User } from './User';
import type { Organization } from './Organization';

export interface OrderAttributes {
  id: number;
  orderDate: Date;
  totalAmount: number;
  userId: number;
  organizationId: number;
}

export interface OrderCreationAttributes extends Optional<OrderAttributes, 'id'> {}

export class Order
  extends Model<OrderAttributes, OrderCreationAttributes>
  implements OrderAttributes
{
  declare id: number;
  declare orderDate: Date;
  declare totalAmount: number;
  declare userId: number;
  declare organizationId: number;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  declare readonly user?: User;
  declare readonly organization?: Organization;
}

Order.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    orderDate: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'order_date',
    },
    totalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: 'total_amount',
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id',
      },
    },
    organizationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'organization_id',
      references: {
        model: 'organizations',
        key: 'id',
      },
    },
  },
  {
    sequelize,
    tableName: 'orders',
    timestamps: true,
    underscored: true,
  }
);
