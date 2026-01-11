const CustomErrorHandler = require("../utils/custom-error-handler");

const validate = (validator) => {
  return (req, res, next) => {
    const { error } = validator(req.body);

    if (error) {
      throw CustomErrorHandler.BadRequest(
        "Kiritilgan ma'lumotlar validator talablariga mos emas"
      );
    }

    next();
  };
};

module.exports = validate;
