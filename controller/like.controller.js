const AutomobileSchema = require("../schema/cars.schema");
const CustomErrorHandler = require("../utils/custom-error-handler");


const toggleLike = async (req, res, next) => {
  try {
    const carId = req.params.carId;
    const userId = req.user.id;

    const car = await AutomobileSchema.findById(carId);
    if (!car) throw CustomErrorHandler.NotFound("Car not found");

    if (!car.likes) car.likes = [];

    const index = car.likes.findIndex(like => like.toString() === userId);

    if (index === -1) {
      car.likes.push(userId); // Layk qo'yish
    } else {
      car.likes.splice(index, 1); // Layk olib tashlash
    }

    await car.save();

    res.status(200).json({
      message: index === -1 ? "Like added" : "Like removed",
      likes: car.likes.length,
      userLiked: index === -1
    });
  } catch (error) {
    next(error);
  }
};

// Layklarni olish
const getLikes = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    let cars = await AutomobileSchema.find().populate("likes", "username email");

    if (role !== "admin" && role !== "superadmin") {
      // User faqat o'z layklarini ko'radi
      cars = cars.map(car => ({
        ...car._doc,
        likes: car.likes.filter(like => like._id.toString() === userId)
      }));
    }

    res.status(200).json(cars);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  toggleLike,
  getLikes
};
