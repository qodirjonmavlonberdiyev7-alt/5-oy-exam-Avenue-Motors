const express = require("express")
const cors = require("cors")
const connectDB = require("./config/db.config")
const path = require("path")
require("dotenv").config()
const cookieParser = require("cookie-parser")
const  errorHandler = require("./middleware/error.middleware")
const automobileRouter = require("./router/automobile.routes")
const brandRouter = require("./router/brand.routes")
const authRouter = require("./router/auth.routes")
const profileRouter = require("./router/profile.routes")
const router = require("./router/multer.routes")
const uploadRouter = require("./router/multer.routes")




const app = express()


app.use(express.json())
app.use(express.urlencoded({extended: true}))
app.use(cors({origin: true, credentials: true}))
app.use(cookieParser())
app.use("/uploads", express.static(path.join(__dirname, "uploads")))



connectDB()


// router
app.use("/api/cars", automobileRouter)
app.use("/api/brands", brandRouter)
app.use("/api/auth", authRouter)
app.use(errorHandler)
app.use("/api/profile/", profileRouter)
app.use(router)
app.use(uploadRouter)




const PORT = process.env.PORT || 3000


app.listen(PORT, () => {
    console.log("Ishladi: " + PORT);
})