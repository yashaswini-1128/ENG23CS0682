/**
 * Logging Middleware
 * Provides structured JSON logging for all backend operations.
 */

const LOG_LEVELS = { DEBUG: 0, INFO: 1, WARN: 2, ERROR: 3 };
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
    if (level === "ERROR") console.error(output);
    else if (level === "WARN") console.warn(output);
    else console.log(output);
  }
}

export const logger = {
  debug: (ctx, msg, data) => log("DEBUG", ctx, msg, data),
  info:  (ctx, msg, data) => log("INFO",  ctx, msg, data),
  warn:  (ctx, msg, data) => log("WARN",  ctx, msg, data),
  error: (ctx, msg, data) => log("ERROR", ctx, msg, data),
};

/**
 * Express request-logger middleware.
 * Usage: app.use(requestLogger)
 */
export function requestLogger(req, res, next) {
  const start = Date.now();
  res.on("finish", () => {
    logger.info("HTTP", `${req.method} ${req.originalUrl}`, {
      status: res.statusCode,
      durationMs: Date.now() - start,
      ip: req.ip,
    });
  });
  next();
}
