const { createLogger, format, transports } = require("winston");
const path = require("path");

const logDir = path.join(__dirname, "../logs");

const logger = createLogger({
  level: "info", 
  format: format.combine(
    format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    format.errors({ stack: true }), // error stack chiqaradi
    format.splat(),
    format.json()
  ),
  defaultMeta: { service: "avenue-motors" },
  transports: [
    // konsolga chiqarish
    new transports.Console({
      format: format.combine(
        format.colorize(),
        format.simple()
      )
    }),
    // errorlar faylga
    new transports.File({ filename: path.join(logDir, "error.log"), level: "error" }),
    // warninglar faylga
    new transports.File({ filename: path.join(logDir, "warn.log"), level: "warn" }),
    // info va barcha loglar faylga
    new transports.File({ filename: path.join(logDir, "combined.log") })
  ],
  exceptionHandlers: [
    new transports.File({ filename: path.join(logDir, "exceptions.log") })
  ]
});

module.exports = logger;
