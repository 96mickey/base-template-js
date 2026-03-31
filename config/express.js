const express = require('express');
const bodyParser = require('body-parser');
const compress = require('compression');
const methodOverride = require('method-override');
const helmet = require('helmet');
const passport = require('passport');
const routes = require('../api/routes');
const { middlewareLogger } = require('./logger');
const strategies = require('./passport');
const error = require('../api/middlewares/error');

const app = express();

app.use(middlewareLogger);
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(compress());
app.use(methodOverride());
app.use(helmet());

app.use(passport.initialize());
passport.use('jwt', strategies.jwt);

app.use(routes);

app.use(error.validationError);
app.use(error.converter);
app.use(error.notFound);
app.use(error.handler);

module.exports = app;
