const express = require('express');
const { celebrate: validate } = require('celebrate');
const controller = require('../../controllers/auth.controller');
const { authorize } = require('../../middlewares/auth');
const { register, login } = require('../../validations/auth.validation');

const router = express.Router();

router.post('/register', validate(register, { allowUnknown: true }), controller.register);
router.post('/login', validate(login, { allowUnknown: true }), controller.login);
router.get('/me', ...authorize(), controller.me);

module.exports = router;
