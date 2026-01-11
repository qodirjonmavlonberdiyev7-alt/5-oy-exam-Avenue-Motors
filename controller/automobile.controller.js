const AutomobileSchema = require("../schema/cars.schema");
const CustomErrorHandler = require("../utils/custom-error-handler");
const { CAR } = require("../constants/messages");
const {BRAND} = require("../constants/messages");
const BrandSchema = require("../schema/brand.schema");

const getAllCars = async (req, res, next) => {
  try {
    const automobiles = await AutomobileSchema.find();
    res.status(200).json(automobiles);
  } catch (error) {
    next(error);
  }
};

const addCar = async (req, res, next) => {
  try {
    const {
      automobile_name,
      brend,     
      horse_power,
      year,
      transmission,
      seats,
      price,
      color,
      fuel_type,
      distance,
      motor,
      tanirovka
    } = req.body;

    const brandExists = await BrandSchema.findById(brend);
    if (!brandExists) {
      throw CustomErrorHandler.NotFound(BRAND.NOT_FOUND);
    }

    const car = await AutomobileSchema.create({
      automobile_name,
      brend,
      horse_power,
      year,
      transmission,
      seats,
      price,
      color,
      fuel_type,
      distance,
      motor,
      tanirovka
    });

    res.status(201).json({
      message: CAR.CREATED,
      data: car
    });

  } catch (error) {
    next(error);
  }
};


const getCarsByBrand = async (req, res, next) => {
  try {
    const { brandId } = req.params;
    const cars = await AutomobileSchema.find({ brand: brandId }).populate(
      "brand"
    );
    res.status(200).json(cars);
  } catch (error) {
    next(error);
  }
};

const getOneCar = async (req, res, next) => {
  try {
    const { id } = req.params;

    const automobile = await AutomobileSchema.findById(id).populate("brand");
    if (!automobile) {
      throw CustomErrorHandler.NotFound(CAR.NOT_FOUND);
    }

    res.status(200).json(automobile);
  } catch (error) {
    next(error);
  }
};

const updateCar = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { price, distance, tonirovka } = req.body;
    const foundedCar = await AutomobileSchema.findById(id);

    if (!foundedCar) {
      throw CustomErrorHandler.NotFound(CAR.NOT_FOUND);
    }
    await AutomobileSchema.findByIdAndUpdate(
      id,
      { price, distance, tonirovka },
      { new: true }
    );

    res.status(200).json({
      message: CAR.UPDATED,
    });
  } catch (error) {
    next(error);
  }
};

const deleteCar = async (req, res, next) => {
  try {
    const { id } = req.params;

    const automobile = await AutomobileSchema.findById(id);

    if (!automobile) {
      throw CustomErrorHandler.NotFound(CAR.NOT_FOUND);
    }

    await AutomobileSchema.findByIdAndDelete(id);

    res.status(200).json({
      message: CAR.DELETED,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllCars,
  getOneCar,
  addCar,
  updateCar,
  deleteCar,
  getCarsByBrand,
};
