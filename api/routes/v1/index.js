const express = require('express');
const authRoutes = require('./auth.route');
const exampleRoutes = require('./example.route');

const router = express.Router();

router.use('/api/v1/auth', authRoutes);
router.use('/api/v1/example', exampleRoutes);

module.exports = router;
