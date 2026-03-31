const bcrypt = require('bcrypt');

/** Plaintext password for seeded accounts — change in production or skip seed. */
const SAMPLE_PASSWORD = 'password12';
const BCRYPT_ROUNDS = 10;

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const passwordHash = await bcrypt.hash(SAMPLE_PASSWORD, BCRYPT_ROUNDS);

    await queryInterface.sequelize.query(`
      INSERT INTO roles (name, created_at, updated_at)
      SELECT 'admin', :now, :now
      WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'admin');
    `, { replacements: { now } });

    const [roleRows] = await queryInterface.sequelize.query(
      'SELECT id, name FROM roles WHERE name IN (\'user\', \'admin\');',
    );
    const roleByName = Object.fromEntries(roleRows.map((r) => [r.name, r.id]));

    if (!roleByName.user) {
      throw new Error('Role "user" is missing. Run migrations before seeding.');
    }
    if (!roleByName.admin) {
      throw new Error('Role "admin" was not created.');
    }

    const users = [
      {
        email: 'demo.user@example.com',
        password_hash: passwordHash,
        first_name: 'Demo',
        last_name: 'User',
        is_active: true,
        role_id: roleByName.user,
        created_at: now,
        updated_at: now,
      },
      {
        email: 'admin@example.com',
        password_hash: passwordHash,
        first_name: 'Sample',
        last_name: 'Admin',
        is_active: true,
        role_id: roleByName.admin,
        created_at: now,
        updated_at: now,
      },
    ];

    const insertUserSql = `
      INSERT INTO users (email, password_hash, first_name, last_name, is_active, role_id, created_at, updated_at)
      SELECT :email, :password_hash, :first_name, :last_name, :is_active, :role_id, :created_at, :updated_at
      WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = :email);
    `;
    await Promise.all(
      users.map((u) => queryInterface.sequelize.query(insertUserSql, { replacements: u })),
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', {
      email: {
        [Sequelize.Op.in]: ['demo.user@example.com', 'admin@example.com'],
      },
    });
    await queryInterface.bulkDelete('roles', { name: 'admin' });
  },
};
