const { port, env } = require('./config/vars');
const sequelize = require('./config/sequelize');
const db = require('./db/models');

const initializeConnections = async () => {
  await db.connectDatabase();
  sequelize.init();
};

const startServer = async () => {
  await initializeConnections();
  // eslint-disable-next-line global-require -- load after DB init
  const app = require('./config/express');
  app.listen(port, () => {
    // eslint-disable-next-line no-console -- startup banner
    console.info(`Server listening on port ${port} [${env}]`);
  });
  module.exports = app;
};

startServer().catch((error) => {
  // eslint-disable-next-line no-console -- fatal startup
  console.error('Failed to start server:', error);
  process.exit(1);
});
