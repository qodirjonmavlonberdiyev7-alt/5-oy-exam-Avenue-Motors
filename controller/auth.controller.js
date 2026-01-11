const AuthSchema = require("../schema/auth.schema");
const CustomErrorHandler = require("../utils/custom-error-handler");
const bcrypt = require("bcryptjs");
const emailSender = require("../utils/email-sender");
const { accessToken, refreshToken } = require("../utils/token-generator");
const logger = require("../utils/logger");

// Register
const register = async (req, res, next) => {
  try {
    const { username, email, password, role } = req.body;
    const foundedUser = await AuthSchema.findOne({ email });

    if (foundedUser) {
      logger.warn(`Register attempt failed: User already exists - ${email}`);
      throw CustomErrorHandler.UnAuthorized("User already exists");
    }

    const hashPassword = await bcrypt.hash(password, 12);
    const randomNumbers = Array.from({ length: 6 }, () => Math.floor(Math.random() * 10)).join("");
    const time = Date.now() + 1000 * 60 * 3;

    await AuthSchema.create({
      username,
      email,
      password: hashPassword,
      role: role || "user",
      otp: randomNumbers,
      otpTime: time,
    });

    await emailSender(randomNumbers, email);

    logger.info(`New user registered: ${email}`);
    res.status(201).json({ message: "Registered" });
  } catch (error) {
    logger.error(`Register failed: ${req.body.email} - ${error.message}`);
    next(error);
  }
};

// Verify
const verify = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    const foundedUser = await AuthSchema.findOne({ email });

    if (!foundedUser) {
      logger.warn(`Verify failed: User not found - ${email}`);
      throw CustomErrorHandler.UnAuthorized("User not found");
    }

    const time = Date.now();
    if (foundedUser.otpTime < time) {
      logger.warn(`Verify failed: OTP expired - ${email}`);
      throw CustomErrorHandler.BadRequest("Otp time expired");
    }

    if (foundedUser.otp !== otp) {
      logger.warn(`Verify failed: Wrong OTP - ${email}`);
      throw CustomErrorHandler.BadRequest("Wrong verification code");
    }

    await AuthSchema.findByIdAndUpdate(foundedUser._id, { isVerified: true });

    const payload = {
      username: foundedUser.username,
      email: foundedUser.email,
      role: foundedUser.role,
      id: foundedUser._id,
    };

    const access_token = accessToken(payload);
    const refresh_token = refreshToken(payload);

    res.cookie("access_token", access_token, { httpOnly: true, maxAge: 1000 * 60 * 15 });
    res.cookie("refresh_token", refresh_token, { httpOnly: true, maxAge: 1000 * 60 * 15 });

    logger.info(`User verified: ${email}`);
    res.status(200).json({ message: "Success", access_token });
  } catch (error) {
    logger.error(`Verify error: ${req.body.email} - ${error.message}`);
    next(error);
  }
};

// Login
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const foundedUser = await AuthSchema.findOne({ email });

    if (!foundedUser) {
      logger.warn(`Login failed: User not found - ${email}`);
      throw CustomErrorHandler.UnAuthorized("User not found");
    }

    const compare = await bcrypt.compare(password, foundedUser.password);

    if (!compare) {
      logger.warn(`Login failed: Invalid password - ${email}`);
      throw CustomErrorHandler.UnAuthorized("Invalid password");
    }

    const payload = {
      username: foundedUser.username,
      email: foundedUser.email,
      role: foundedUser.role,
      id: foundedUser._id,
    };

    const access_token = accessToken(payload);
    const refresh_token = refreshToken(payload);

    res.cookie("access_token", access_token, { httpOnly: true, maxAge: 1000 * 60 * 15 });
    res.cookie("refresh_token", refresh_token, { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 * 15 });

    logger.info(`User logged in: ${email}`);
    res.status(200).json({ message: "Success", access_token });
  } catch (error) {
    logger.error(`Login error: ${req.body.email} - ${error.message}`);
    next(error);
  }
};

// Logout
const logout = async (req, res, next) => {
  try {
    res.clearCookie("access_token");
    res.clearCookie("refresh_token");
    logger.info(`User logged out: ${req.user?.email || "Unknown"}`);
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    logger.error(`Logout error: ${error.message}`);
    next(error);
  }
};

// Resend OTP
const resendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await AuthSchema.findOne({ email });

    if (!user) {
      logger.warn(`Resend OTP failed: User not found - ${email}`);
      throw CustomErrorHandler.UnAuthorized("User not found");
    }

    const randomNumbers = Array.from({ length: 6 }, () => Math.floor(Math.random() * 10)).join(" ");
    const time = Date.now() + 1000 * 60 * 5;

    await AuthSchema.findByIdAndUpdate(user._id, { otp: randomNumbers, otpTime: time });
    await emailSender(randomNumbers, email);

    logger.info(`OTP resent: ${email}`);
    res.status(200).json({ message: "Success" });
  } catch (error) {
    logger.error(`Resend OTP error: ${req.body.email} - ${error.message}`);
    next(error);
  }
};

// Forgot Password
const forgotPassword = async (req, res, next) => {
  try {
    const { email, otp, new_password } = req.body;
    const foundedUser = await AuthSchema.findOne({ email });

    if (!foundedUser) {
      logger.warn(`Forgot password failed: User not found - ${email}`);
      throw CustomErrorHandler.UnAuthorized("User not found");
    }

    const time = Date.now();
    if (!foundedUser.otpTime || foundedUser.otpTime < time) {
      logger.warn(`Forgot password failed: OTP expired - ${email}`);
      throw CustomErrorHandler.BadRequest("Otp time expired");
    }

    if (foundedUser.otp !== otp) {
      logger.warn(`Forgot password failed: Wrong OTP - ${email}`);
      throw CustomErrorHandler.BadRequest("Wrong verification code");
    }

    const hashPassword = await bcrypt.hash(new_password, 12);
    await AuthSchema.findByIdAndUpdate(foundedUser._id, { password: hashPassword, otp: null, otpTime: null });

    const payload = {
      username: foundedUser.username,
      email: foundedUser.email,
      role: foundedUser.role,
      id: foundedUser._id,
    };

    const access_token = accessToken(payload);
    const refresh_token = refreshToken(payload);

    res.cookie("access_token", access_token, { httpOnly: true, maxAge: 1000 * 60 * 15 });
    res.cookie("refresh_token", refresh_token, { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 * 15 });

    logger.info(`Password changed via forgotPassword: ${email}`);
    res.status(200).json({ message: "Password successfully changed", access_token });
  } catch (error) {
    logger.error(`Forgot password error: ${req.body.email} - ${error.message}`);
    next(error);
  }
};

// Change Password
const changePassword = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { old_password, new_password } = req.body;
    const user = await AuthSchema.findById(userId);

    if (!user) {
      logger.warn(`Change password failed: User not found - ID: ${userId}`);
      throw CustomErrorHandler.UnAuthorized("User not found");
    }

    const isMatch = await bcrypt.compare(old_password, user.password);
    if (!isMatch) {
      logger.warn(`Change password failed: Old password incorrect - ID: ${userId}`);
      throw CustomErrorHandler.BadRequest("Old password is incorrect");
    }

    const hashedPassword = await bcrypt.hash(new_password, 12);
    await AuthSchema.findByIdAndUpdate(userId, { password: hashedPassword });

    logger.info(`Password changed successfully: ${user.email}`);
    res.status(200).json({ message: "Password successfully changed" });
  } catch (error) {
    logger.error(`Change password error: ID: ${req.user?.id} - ${error.message}`);
    next(error);
  }
};

module.exports = {
  register,
  login,
  verify,
  logout,
  resendOtp,
  forgotPassword,
  changePassword,
};
