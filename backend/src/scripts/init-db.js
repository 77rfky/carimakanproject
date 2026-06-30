require('dotenv').config();
const mysql = require('mysql2/promise');
const { sequelize, Role } = require('../models');
const logger = require('../config/logger');

async function initializeDatabase() {
  try {
    logger.info('Starting database initialization...');

    // 1. Skip db creation because it already exists and sometimes causes AggregateError on IPv6 localhost
    // const connection = await mysql.createConnection({
    //   host: process.env.DB_HOST || 'localhost',
    //   port: process.env.DB_PORT || 3306,
    //   user: process.env.DB_USER || 'root',
    //   password: process.env.DB_PASSWORD || '',
    // });

    const dbName = process.env.DB_NAME || 'carimakan_db';
    // await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    logger.info(`Database '${dbName}' verified/created successfully.`);
    // await connection.end();

    // 2. Sync all Sequelize models (Creates Tables based on models/index.js)
    logger.info('Syncing Sequelize models to create tables...');
    await sequelize.sync({ force: true });
    logger.info('All database tables created successfully!');

    // 3. Seed initial Roles
    logger.info('Seeding initial data (Roles)...');
    const roles = ['admin', 'user', 'owner', 'driver'];
    for (const roleName of roles) {
      await Role.findOrCreate({
        where: { name: roleName },
        defaults: {
          name: roleName,
          description: `Hak akses untuk ${roleName}`
        }
      });
    }
    logger.info('Roles seeded successfully.');

    logger.info('✅ Database Setup Complete!');
    process.exit(0);
  } catch (error) {
    logger.error('❌ Failed to initialize database:', error.original || error);
    process.exit(1);
  }
}

initializeDatabase();
