/**
 * Template controller — duplicate this pattern for interview exercises.
 */
exports.protectedPing = async (req, res) => {
  res.json({
    message: 'Authenticated route example',
    userId: req.user.id,
    email: req.user.email,
  });
};
