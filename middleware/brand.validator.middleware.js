const CustomErrorHandler = require("../utils/custom-error-handler");
const { BrandValidator } = require("../validator/brand.validation");

const brandMiddleware = (req, res, next) => {
  const { error } = BrandValidator(req.body);

  if (error) {
    return next(
      CustomErrorHandler.BadRequest(
        "Kiritilgan ma'lumotlar validator talablariga mos emas"
      )
    );
  }

  next();
};

module.exports = brandMiddleware;
