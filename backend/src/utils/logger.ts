import { createLogger, format, transports } from 'winston';
import path from 'path';

const logDir = 'logs'; // Directory for logs

const logger = createLogger({
  level: 'info', // Default logging level
  format: format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.errors({ stack: true }), // Log stack traces for errors
    format.splat() // Allows for string interpolation
  ),
  transports: [
    new transports.Console({
      format: format.combine(
        format.colorize(), // Colorize output for console
        format.simple() // Simple format for console
      )
    }),
    new transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
      format: format.combine(format.timestamp(), format.json())
    }),
    new transports.File({
      filename: path.join(logDir, 'combined.log'),
      format: format.combine(format.timestamp(), format.json())
    })
  ],
  exceptionHandlers: [
    new transports.File({
      filename: path.join(logDir, 'exceptions.log'),
      format: format.combine(format.timestamp(), format.json())
    })
  ],
  rejectionHandlers: [
    new transports.File({
      filename: path.join(logDir, 'rejections.log'),
      format: format.combine(format.timestamp(), format.json())
    })
  ]
});

export default logger;
