const {Router} = require("express")
const { getAllBrands, getOneBrand, addBrand, updateBrand, deleteBrand } = require("../controller/brand.controller")
const verifyToken = require("../middleware/auth.middleware")
const isAdmin = require("../middleware/admin.middleware")
const brandMiddleware = require("../middleware/brand.validator.middleware")


const brandRouter = Router()

brandRouter.get("/get_all_brands",verifyToken, getAllBrands)
brandRouter.get("/get_one_brand/:id",verifyToken, getOneBrand)

brandRouter.post("/add_brand",verifyToken, isAdmin,brandMiddleware, addBrand)
brandRouter.put("/update_brand/:id",verifyToken, isAdmin,brandMiddleware, updateBrand)
brandRouter.delete("/delete_brand/:id",verifyToken, isAdmin, deleteBrand)

module.exports = brandRouter