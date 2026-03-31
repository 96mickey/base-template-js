const JwtStrategy = require('passport-jwt').Strategy;
const { ExtractJwt } = require('passport-jwt');
const { jwtConfig } = require('./vars');

const jwtOptions = {
  secretOrKey: jwtConfig.secret,
  issuer: jwtConfig.issuer,
  audience: jwtConfig.audience,
  jwtFromRequest: ExtractJwt.fromAuthHeaderWithScheme('JWT'),
};

const jwtVerify = async (payload, done) => {
  try {
    const { User, Role } = global.sequelize.Database1.models;
    const user = await User.findByPk(payload.sub, {
      include: [{ model: Role, as: 'Role' }],
    });
    if (!user || !user.is_active) {
      return done(null, false);
    }
    return done(null, user);
  } catch (error) {
    return done(error, false);
  }
};

exports.jwt = new JwtStrategy(jwtOptions, jwtVerify);
