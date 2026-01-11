const { Router } = require("express");
const upload = require("../middleware/multer");
const { uploadCarImage } = require("../controller/multer.controller");
const verifyToken = require("../middleware/auth.middleware");
const isAdmin = require("../middleware/admin.middleware");

const uploadRouter = Router();

uploadRouter.post(
  "/car_image",
  verifyToken,
  isAdmin,
  upload.single("image"),
  uploadCarImage
);

module.exports = uploadRouter;
