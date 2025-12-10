import { Organization } from './Organization';
import { User } from './User';
import { Order } from './Order';

Organization.hasMany(User, {
  foreignKey: 'organizationId',
  as: 'users',
});

User.belongsTo(Organization, {
  foreignKey: 'organizationId',
  as: 'organization',
});

Organization.hasMany(Order, {
  foreignKey: 'organizationId',
  as: 'orders',
});

Order.belongsTo(Organization, {
  foreignKey: 'organizationId',
  as: 'organization',
});

User.hasMany(Order, {
  foreignKey: 'userId',
  as: 'orders',
});

Order.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user',
});

export { Organization, User, Order };
