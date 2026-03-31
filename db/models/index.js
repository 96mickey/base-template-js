const Sequelize = require('sequelize');
const { dbConfig } = require('../../config/vars');

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
  },
);

require('./role')(sequelize, Sequelize.DataTypes);
require('./user')(sequelize, Sequelize.DataTypes);

const { models } = sequelize;

Object.keys(models).forEach((modelName) => {
  if (models[modelName].associate) {
    models[modelName].associate(models);
  }
});

const connectDatabase = async () => {
  await sequelize.authenticate();
};

module.exports = {
  sequelize,
  connectDatabase,
};
