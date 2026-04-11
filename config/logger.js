/* eslint-disable import/no-extraneous-dependencies */
const winston = require('winston');
const expressWinston = require('express-winston');
const DailyRotateFile = require('winston-daily-rotate-file');

// General-purpose logger instance for application-wide use
exports.logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),
  transports: [
    // Console logging for development and debugging
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.printf((info) => {
          const {
            level, message, timestamp, stack,
          } = info;
          if (stack) {
            return `${timestamp} ${level}: ${message}\n${stack}`;
          }
          return `${timestamp} ${level}: ${message}`;
        }),
      ),
    }),
    // File logging with daily rotation for errors
    new DailyRotateFile({
      filename: 'error-%DATE%.log',
      dirname: './logs',
      level: 'error',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d',
    }),
    // File logging with daily rotation for all logs
    new DailyRotateFile({
      filename: 'combined-%DATE%.log',
      dirname: './logs',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d',
    }),
  ],
});

exports.middlewareLogger = expressWinston.logger({
  // Map HTTP status to log level so 4xx/5xx are not logged as info
  statusLevels: true,
  transports: [
    // Console logging for development and debugging
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(), // Colorize console logs
        winston.format.simple(),
      ),
    }),

    // File logging with daily rotation for production
    new DailyRotateFile({
      filename: 'http-%DATE%.log',
      dirname: './logs',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d',
    }),
  ],
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json(), // JSON format for file logs
  ),
  expressFormat: true,
  requestWhitelist: [...expressWinston.requestWhitelist, 'body'],
  responseWhitelist: [...expressWinston.responseWhitelist, 'body'],
  dynamicMeta: (req, res) => ({
    durationMs: res.responseTime,
  }),
});
