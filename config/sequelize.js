const db = require('../db/models');

/**
 * Exposes `global.sequelize.Database1` so middleware and passport match the old layout.
 */
exports.init = () => {
  if (!db || !db.sequelize) {
    throw new Error('Database not initialized. Check db/models/index.js');
  }
  global.sequelize = {
    Database1: db.sequelize,
  };
};
