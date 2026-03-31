/**
 * Strip secrets before sending a user in JSON responses.
 */
exports.toPublicUser = (user) => ({
  id: user.id,
  email: user.email,
  first_name: user.first_name,
  last_name: user.last_name,
  role: user.Role ? user.Role.name : undefined,
});
