const express = require('express');
const controller = require('../../controllers/example.controller');
const { authorize } = require('../../middlewares/auth');

const router = express.Router();

/** Copy this file when adding new resources (e.g. `orders.route.js`). */
router.get('/protected/ping', ...authorize(), controller.protectedPing);

module.exports = router;
