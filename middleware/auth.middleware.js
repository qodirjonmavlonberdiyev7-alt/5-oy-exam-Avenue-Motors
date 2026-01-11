const jwt = require("jsonwebtoken");
const CustomErrorHandler = require("../utils/custom-error-handler");

const verifyToken = (req, res, next) => {
    try {
        const access_token = req.cookies.access_token || req.headers["authorization"]?.split(" ")[1];

        if (!access_token) {
            throw CustomErrorHandler.UnAuthorized("Access token not found");
        }

        let decoded;
        try {
            decoded = jwt.verify(access_token, process.env.SECRET);
        } catch (err) {
            throw CustomErrorHandler.UnAuthorized("Invalid or expired token");
        }
        req.user = decoded; 
        next();

    } catch (error) {
        next(error);
    }
};

module.exports = verifyToken;
