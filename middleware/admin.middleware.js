const CustomErrorHandler = require("../utils/custom-error-handler");

const isAdmin = (req, res, next) => {
    try {
        if (!req.user) {
            throw CustomErrorHandler.UnAuthorized("User not authenticated");
        }

        if (!["admin", "superadmin"].includes(req.user.role)) {
            throw CustomErrorHandler.Forbidden("Admin yoki superadmin ruxsati kerak");
        }

        next();
    } catch (error) {
        next(error);
    }
};

module.exports = isAdmin;
