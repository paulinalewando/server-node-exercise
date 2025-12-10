import { connectDatabase, disconnectDatabase } from '../config/database';
import { Organization, User, Order } from '../models';
import logger from '../config/logger';

async function seed() {
  try {
    logger.info('Starting database seed...');

    await connectDatabase();

    await Order.destroy({ where: {}, force: true });
    await User.destroy({ where: {}, force: true });
    await Organization.destroy({ where: {}, force: true });

    logger.info('Cleared existing data');

    const organizations = await Organization.bulkCreate([
      {
        name: 'Tech Innovations Inc',
        industry: 'Technology',
        dateFounded: new Date('2015-03-15'),
      },
      {
        name: 'Global Trading Corp',
        industry: 'Finance',
        dateFounded: new Date('2010-07-22'),
      },
    ]);

    logger.info(`Created ${organizations.length} organizations`);

    const users = await User.bulkCreate([
      {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@techinnovations.com',
        organizationId: organizations[0].id,
        dateCreated: new Date('2020-01-10'),
      },
      {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@techinnovations.com',
        organizationId: organizations[0].id,
        dateCreated: new Date('2020-02-15'),
      },
      {
        firstName: 'Bob',
        lastName: 'Johnson',
        email: 'bob.johnson@techinnovations.com',
        organizationId: organizations[0].id,
        dateCreated: new Date('2020-03-20'),
      },
      {
        firstName: 'Alice',
        lastName: 'Williams',
        email: 'alice.williams@techinnovations.com',
        organizationId: organizations[0].id,
        dateCreated: new Date('2020-04-25'),
      },
      {
        firstName: 'Charlie',
        lastName: 'Brown',
        email: 'charlie.brown@techinnovations.com',
        organizationId: organizations[0].id,
        dateCreated: new Date('2020-05-30'),
      },
      {
        firstName: 'David',
        lastName: 'Davis',
        email: 'david.davis@globaltrading.com',
        organizationId: organizations[1].id,
        dateCreated: new Date('2019-06-10'),
      },
      {
        firstName: 'Emma',
        lastName: 'Wilson',
        email: 'emma.wilson@globaltrading.com',
        organizationId: organizations[1].id,
        dateCreated: new Date('2019-07-15'),
      },
      {
        firstName: 'Frank',
        lastName: 'Miller',
        email: 'frank.miller@globaltrading.com',
        organizationId: organizations[1].id,
        dateCreated: new Date('2019-08-20'),
      },
      {
        firstName: 'Grace',
        lastName: 'Taylor',
        email: 'grace.taylor@globaltrading.com',
        organizationId: organizations[1].id,
        dateCreated: new Date('2019-09-25'),
      },
      {
        firstName: 'Henry',
        lastName: 'Anderson',
        email: 'henry.anderson@globaltrading.com',
        organizationId: organizations[1].id,
        dateCreated: new Date('2019-10-30'),
      },
    ]);

    logger.info(`Created ${users.length} users`);

    const orders = [];
    const baseDate = new Date('2023-01-01');

    for (let i = 0; i < 20; i++) {
      const userIndex = i % 10;
      const user = users[userIndex];
      const orderDate = new Date(baseDate.getTime() + i * 7 * 24 * 60 * 60 * 1000); // 1 week apart
      const totalAmount = Math.floor(Math.random() * 9000) + 1000; // Random amount between 1000-10000

      orders.push({
        orderDate,
        totalAmount,
        userId: user.id,
        organizationId: user.organizationId,
      });
    }

    await Order.bulkCreate(orders);

    logger.info(`Created ${orders.length} orders`);

    logger.info('Database seed completed successfully!');
    logger.info('Summary:');
    logger.info(`  - Organizations: ${organizations.length}`);
    logger.info(`  - Users: ${users.length}`);
    logger.info(`  - Orders: ${orders.length}`);

    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    logger.error('Error seeding database:', error);
    await disconnectDatabase();
    process.exit(1);
  }
}

seed();
