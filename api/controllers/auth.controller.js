/* eslint-disable camelcase -- request body and DB columns use snake_case */
const bcrypt = require('bcrypt');
const httpStatus = require('http-status');
const { bcryptRounds, defaultRoleName } = require('../../config/vars');
const APIError = require('../utils/APIError');
const { toPublicUser } = require('../helpers/auth.helpers');

const models = () => global.sequelize.Database1.models;

exports.register = async (req, res, next) => {
  try {
    const {
      User,
      Role,
    } = models();
    const {
      email,
      password,
      first_name,
      last_name,
    } = req.body;
    const normalizedEmail = email.toLowerCase();

    const existing = await User.findOne({ where: { email: normalizedEmail } });
    if (existing) {
      throw new APIError({
        message: 'Email already registered',
        status: httpStatus.CONFLICT,
      });
    }

    const role = await Role.findOne({ where: { name: defaultRoleName } });
    if (!role) {
      throw new APIError({
        message: 'Default role missing. Run database migrations.',
        status: httpStatus.INTERNAL_SERVER_ERROR,
      });
    }

    const password_hash = await bcrypt.hash(password, bcryptRounds);
    const user = await User.create({
      email: normalizedEmail,
      password_hash,
      first_name: first_name || null,
      last_name: last_name || null,
      role_id: role.id,
    });

    const withRole = await User.findByPk(user.id, {
      include: [{ model: Role, as: 'Role' }],
    });

    const token = withRole.issueAccessToken(withRole.Role);
    return res.status(httpStatus.CREATED).json({
      user: toPublicUser(withRole),
      token,
    });
  } catch (error) {
    return next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const {
      User,
      Role,
    } = models();
    const { email, password } = req.body;
    const user = await User.findOne({
      where: { email: email.toLowerCase() },
      include: [{ model: Role, as: 'Role' }],
    });

    if (!user) {
      throw new APIError({
        message: 'Invalid email or password',
        status: httpStatus.UNAUTHORIZED,
      });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      throw new APIError({
        message: 'Invalid email or password',
        status: httpStatus.UNAUTHORIZED,
      });
    }

    const token = user.issueAccessToken(user.Role);
    return res.json({
      user: toPublicUser(user),
      token,
    });
  } catch (error) {
    return next(error);
  }
};

exports.me = async (req, res) => res.json({ user: toPublicUser(req.user) });
