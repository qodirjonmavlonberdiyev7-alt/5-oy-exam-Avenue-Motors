

const { Router } = require("express");
const verifyToken = require("../middleware/auth.middleware");
const {
  getProfile,
  deleteAccount,
  changePassword,
  getAdminBrandsAndCars
} = require("../controller/profile.controller");

const profileRouter = Router();

profileRouter.get("/", verifyToken, getProfile);
profileRouter.delete("/", verifyToken, deleteAccount);
profileRouter.put("/change_password", verifyToken, changePassword);
profileRouter.get("/admin_data", verifyToken, getAdminBrandsAndCars);

module.exports = profileRouter;
