const path = require('path');

require('dotenv-safe').config({
  path: path.join(__dirname, '../.env'),
  sample: path.join(__dirname, '../.env.example'),
  allowEmptyValues: true,
});

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: Number.parseInt(process.env.PORT || '3010', 10),

  dbConfig: {
    database: process.env.DATABASE_NAME,
    username: process.env.DATABASE_USERNAME,
    /** Empty string is valid for local peer/trust auth without a password */
    password: process.env.DATABASE_PASSWORD ?? '',
    host: process.env.DATABASE_HOST,
    port: Number.parseInt(process.env.DATABASE_PORT || '5432', 10),
    dialect: 'postgres',
    logging: process.env.SQL_LOGGING === 'true'
      // eslint-disable-next-line no-console -- optional SQL debug
      ? console.log
      : false,
  },

  jwtConfig: {
    algo: 'HS256',
    secret: process.env.JWT_SECRET,
    expiryMinutes: Number.parseInt(process.env.JWT_EXPIRATION_MINUTES || '60', 10),
    issuer: process.env.JWT_ISSUER || 'auth-starter',
    audience: process.env.JWT_AUDIENCE || 'auth-starter-clients',
  },

  bcryptRounds: Number.parseInt(process.env.BCRYPT_ROUNDS || '10', 10),

  /** Default role name assigned on self-service register */
  defaultRoleName: process.env.DEFAULT_ROLE_NAME || 'user',
};
