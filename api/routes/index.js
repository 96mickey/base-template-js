const express = require('express');
const routesV1 = require('./v1');

const router = express.Router();

router.get('/healthz', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

router.use(routesV1);

module.exports = router;
