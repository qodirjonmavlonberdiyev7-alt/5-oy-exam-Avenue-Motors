const logger = require("../utils/logger");
const CustomErrorHandler = require("../utils/custom-error-handler");

const uploadCarImage = (req, res, next) => {
  try {
    if (!req.file) {
      logger.warn("Upload failed: No file uploaded");
      throw CustomErrorHandler.BadRequest("Rasm tanlanmagan");
    }

    logger.info(`File uploaded successfully: ${req.file.filename}`);
    res.status(200).json({
      message: "Rasm muvaffaqiyatli yuklandi",
      file: req.file.filename,
    });
  } catch (error) {
    logger.error(`Upload error: ${error.message}`);
    next(error);
  }
};

module.exports = { uploadCarImage };
