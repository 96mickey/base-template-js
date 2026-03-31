/**
 * Sequelize CLI config (migrations). Mirrors db settings from .env.
 */
const path = require('path');

require('dotenv-safe').config({
  path: path.join(__dirname, '../.env'),
  sample: path.join(__dirname, '../.env.example'),
  allowEmptyValues: true,
});

const common = {
  username: process.env.DATABASE_USERNAME,
  password: process.env.DATABASE_PASSWORD ?? '',
  database: process.env.DATABASE_NAME,
  host: process.env.DATABASE_HOST,
  port: Number.parseInt(process.env.DATABASE_PORT || '5432', 10),
  dialect: 'postgres',
};

module.exports = {
  development: common,
  test: common,
  production: common,
};
