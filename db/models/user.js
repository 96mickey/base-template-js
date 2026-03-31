const jwt = require('jsonwebtoken');
const { jwtConfig } = require('../../config/vars');

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    'User',
    {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: DataTypes.INTEGER,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
      },
      password_hash: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      first_name: {
        type: DataTypes.STRING(128),
        allowNull: true,
      },
      last_name: {
        type: DataTypes.STRING(128),
        allowNull: true,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      role_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
    },
    {
      tableName: 'users',
      underscored: true,
    },
  );

  User.associate = (models) => {
    User.belongsTo(models.Role, { foreignKey: 'role_id', as: 'Role' });
  };

  /**
   * Issue a JWT for this user. Pass the Role instance (or rely on this.Role when loaded).
   */
  User.prototype.issueAccessToken = function issueAccessToken(role) {
    const r = role || this.Role;
    const roleName = r ? r.name : 'user';
    return jwt.sign(
      {
        sub: this.id,
        email: this.email,
        role: roleName,
      },
      jwtConfig.secret,
      {
        algorithm: jwtConfig.algo,
        expiresIn: `${jwtConfig.expiryMinutes}m`,
        issuer: jwtConfig.issuer,
        audience: jwtConfig.audience,
      },
    );
  };

  return User;
};
