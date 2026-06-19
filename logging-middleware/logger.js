/**
 * Logging Middleware
 * Campus Notifications Microservice
 * Provides structured logging for all application events.
 */

const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
};

const CURRENT_LEVEL = LOG_LEVELS.DEBUG;

function formatLog(level, context, message, data = {}) {
  return {
    timestamp: new Date().toISOString(),
    level,
    context,
    message,
    ...data,
  };
}

function log(level, context, message, data) {
  if (LOG_LEVELS[level] >= CURRENT_LEVEL) {
    const entry = formatLog(level, context, message, data);
    const output = JSON.stringify(entry);
    switch (level) {
      case "ERROR":
        console.error(output);
        break;
      case "WARN":
        console.warn(output);
        break;
      default:
        console.log(output);
    }
  }
}

export const logger = {
  debug: (context, message, data) => log("DEBUG", context, message, data),
  info: (context, message, data) => log("INFO", context, message, data),
  warn: (context, message, data) => log("WARN", context, message, data),
  error: (context, message, data) => log("ERROR", context, message, data),
};
