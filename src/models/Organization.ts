import { Model, DataTypes, Optional } from 'sequelize';
import { sequelize } from '../config/database';

export interface OrganizationAttributes {
  id: number;
  name: string;
  industry: string;
  dateFounded: Date;
}

export interface OrganizationCreationAttributes
  extends Optional<OrganizationAttributes, 'id'> {}

export class Organization
  extends Model<OrganizationAttributes, OrganizationCreationAttributes>
  implements OrganizationAttributes
{
  declare id: number;
  declare name: string;
  declare industry: string;
  declare dateFounded: Date;

  declare readonly createdAt: Date;
  declare readonly updatedAt: Date;
}

Organization.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    industry: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    dateFounded: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'date_founded',
    },
  },
  {
    sequelize,
    tableName: 'organizations',
    timestamps: true,
    underscored: true,
  }
);

