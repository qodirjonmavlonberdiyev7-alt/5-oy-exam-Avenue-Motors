const CustomErrorHandler = require("../utils/custom-error-handler");
const {CarValidator} = require("../validator/car.validation")

const carMiddleware = (req, res, next) => {
  const { error } = CarValidator(req.body);

  if (error) {
    return next(
      CustomErrorHandler.BadRequest(
        "Kiritilgan avtomobil ma'lumotlari validator talablariga mos emas"
      )
    );
  }

  next();
};

module.exports = carMiddleware;
