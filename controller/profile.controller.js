const AuthSchema = require("../schema/auth.schema");
const BrandSchema = require("../schema/brand.schema");
const AutomobileSchema = require("../schema/cars.schema");
const bcrypt = require("bcryptjs");
const CustomErrorHandler = require("../utils/custom-error-handler");


const getProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    const user = await AuthSchema.findById(userId).select("-password -otp -otpTime");
    if (!user) throw CustomErrorHandler.NotFound("Foydalanuvchi topilmadi");

    let brands = [];
    let cars = [];
    let likes = [];

    if (["admin", "superadmin"].includes(userRole)) {
      brands = await BrandSchema.find({}).sort({ name: 1 });
      cars = await AutomobileSchema.find({ createdBy: userId }).populate("brand createdBy");
      likes = cars.map(car => ({
        carId: car._id,
        likes: car.likes
      }));
    } else {
      cars = await AutomobileSchema.find({ createdBy: userId }).populate("brand createdBy");
      likes = cars.map(car => ({
        carId: car._id,
        likes: car.likes.filter(like => like.user.toString() === userId)
      }));
    }

    res.status(200).json({
      user,
      brands,
      cars,
      likes
    });
  } catch (error) {
    next(error);
  }
};

// Akkauntni o'chirish
const deleteAccount = async (req, res, next) => {
  try {
    const userId = req.user.id;
    await AuthSchema.findByIdAndDelete(userId);
    await AutomobileSchema.deleteMany({ createdBy: userId });
    res.status(200).json({ message: "Account va avtomobillar o'chirildi" });
  } catch (error) {
    next(error);
  }
};

// Parolni o'zgartirish
const changePassword = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { old_password, new_password } = req.body;

    const user = await AuthSchema.findById(userId);
    if (!user) throw CustomErrorHandler.NotFound("Foydalanuvchi topilmadi");

    const isMatch = await bcrypt.compare(old_password, user.password);
    if (!isMatch) throw CustomErrorHandler.BadRequest("Eski parol noto'g'ri");

    const hashPassword = await bcrypt.hash(new_password, 12);
    await AuthSchema.findByIdAndUpdate(userId, { password: hashPassword });

    res.status(200).json({ message: "Parol muvaffaqiyatli o'zgartirildi" });
  } catch (error) {
    next(error);
  }
};

// Admin: barcha brend va mashinalarni ko'rish
const getAdminBrandsAndCars = async (req, res, next) => {
  try {
    if (!["admin", "superadmin"].includes(req.user.role)) {
      throw CustomErrorHandler.Forbidden("Faqat admin yoki superadmin ko‘ra oladi");
    }

    const brands = await BrandSchema.find({}).sort({ name: 1 });
    const cars = await AutomobileSchema.find({}).populate("brand createdBy");

    res.status(200).json({ brands, cars });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  deleteAccount,
  changePassword,
  getAdminBrandsAndCars
};
