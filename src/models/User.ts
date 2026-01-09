import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import type { Organization } from './Organization';

export interface UserAttributes {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  organizationId: number;
  dateCreated: Date;
}

export interface UserCreationAttributes extends Optional<UserAttributes, 'id'> {}

export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  declare id: number;
  declare firstName: string;
  declare lastName: string;
  declare email: string;
  declare organizationId: number;
  declare dateCreated: Date;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;

  declare readonly organization?: Organization;
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    firstName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'first_name',
    },
    lastName: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'last_name',
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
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
    dateCreated: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'date_created',
    },
  },
  {
    sequelize,
    tableName: 'users',
    timestamps: true,
    underscored: true,
  }
);
