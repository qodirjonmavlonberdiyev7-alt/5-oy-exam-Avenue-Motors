
const {Router} = require("express")
const { getAllCars, getOneCar, addCar, updateCar, deleteCar, getCarsByBrand } = require("../controller/automobile.controller")
const verifyToken = require("../middleware/auth.middleware")
const isAdmin = require("../middleware/admin.middleware")
const carMiddleware = require("../middleware/car.validator.middleware")

const automobileRouter = Router()

automobileRouter.get("/get_all_cars",verifyToken, getAllCars)
automobileRouter.get("/get_one_car/:id",verifyToken, getOneCar)
automobileRouter.get("/brand/:brandId",verifyToken, getCarsByBrand)

automobileRouter.post("/add_car",verifyToken, isAdmin, carMiddleware, addCar)
automobileRouter.put("/update_car/:id",verifyToken, isAdmin,carMiddleware, updateCar)
automobileRouter.delete("/delete_car/:id",verifyToken, isAdmin, deleteCar)


module.exports = automobileRouter