const CustomErrorHandler = require("../utils/custom-error-handler");
const logger = require("../utils/logger");

module.exports = function(err, req, res, next) {
    try {
        if (err instanceof CustomErrorHandler) {
            logger.error(`Status: ${err.status}, Message: ${err.message}`);
            return res.status(err.status).json({ message: err.message, error: err.errors });
        }

        if (err.name === "ValidationError") {
            const errorMessages = err.message.split(",");
            logger.warn(`Validation error: ${errorMessages}`);
            return res.status(400).json({ message: errorMessages });
        }

        logger.error(`Server error: ${err.message}`);
        res.status(500).json({ message: err.message });
    } catch (error) {
        logger.error(`Middleware error: ${error.message}`);
        res.status(500).json({ message: error.message });
    }
};
