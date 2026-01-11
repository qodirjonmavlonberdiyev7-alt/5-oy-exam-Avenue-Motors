const {Router} = require("express")
const { register, verify, login, forgotPassword, resendOtp, logout, changePassword } = require("../controller/auth.controller")
const verifyToken = require("../middleware/auth.middleware")

const authRouter = Router()

authRouter.post("/register", register)
authRouter.post("/verify", verify)
authRouter.post("/login", login)
authRouter.post("/forgot_password", forgotPassword)
authRouter.post("/logout", logout )
authRouter.post("/resend_otp", resendOtp)
authRouter.put("/change_password",verifyToken, changePassword)

module.exports = authRouter