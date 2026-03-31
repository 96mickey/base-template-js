const passport = require('passport');
const APIError = require('../utils/APIError');

const normalizeAuthHeader = (req, _res, next) => {
  const raw = req.headers.authorization;
  if (!raw) {
    return next();
  }
  const parts = raw.trim().split(/\s+/);
  if (parts.length < 2) {
    return next();
  }
  const [scheme, ...rest] = parts;
  const token = rest.join(' ');
  if (scheme.toLowerCase() === 'bearer' || scheme.toUpperCase() === 'JWT') {
    req.headers.authorization = `JWT ${token}`;
  }
  return next();
};

const authenticateJwt = (req, res, next) => {
  passport.authenticate('jwt', { session: false }, (err, user, info) => {
    if (err || !user) {
      const message = info?.message || err?.message || 'Unauthorized';
      return next(new APIError({ message, status: 401, errors: [message] }));
    }
    req.user = user;
    return next();
  })(req, res, next);
};

/**
 * Protect a route with JWT (`Authorization: JWT <token>` or `Bearer <token>`).
 * @returns {import('express').RequestHandler[]}
 */
exports.authorize = () => [normalizeAuthHeader, authenticateJwt];
