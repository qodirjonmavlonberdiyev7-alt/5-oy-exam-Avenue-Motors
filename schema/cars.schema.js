const { Schema, model } = require("mongoose");

const Automobile = new Schema(
  {
    automobile_name: {
      type: String,
      required: [true, "Avtomobil nomi kiritilishi shart"],
      trim: true,
      minlength: [5, "Avtomobil nomi kamida 5 ta belgidan iborat bo'lishi kerak"]
    },

    brand: {
      type: Schema.Types.ObjectId,
      ref: "Brand",
      required: [true, "Brand kiritilishi shart"]
    },

    motor: {
      type: Number,
      required: [true, "Motor qiymati kiritilishi shart"]
    },

    horse_power: {
      type: Number,
      required: [true, "Horse power kiritilishi shart"],
      min: [1, "Horse power 1 dan kam bo'lishi mumkin emas"]
    },

    year: {
      type: Number,
      required: [true, "Ishlab chiqarilgan yil kiritilishi shart"],
      min: [1886, "Yil 1886 dan kichik bo'lishi mumkin emas"],
      max: [new Date().getFullYear(), `Yil ${new Date().getFullYear()} dan katta bo'lishi mumkin emas`]
    },

    transmission: {
      type: String,
      required: [true, "Transmission kiritilishi shart"],
      enum: {
        values: ["mexanik", "avtomat"],
        message: "Transmission faqat 'mexanik' yoki 'avtomat' bo'lishi mumkin"
      }
    },

    fuel_type: {
      type: String,
      required: [true, "Yoqilg‘i turi kiritilishi shart"],
      enum: {
        values: ["benzin", "gaz", "dizel", "elektr", "gibrid"],
        message: "Fuel type faqat 'benzin', 'gaz', 'dizel', 'elektr' yoki 'gibrid' bo'lishi mumkin"
      }
    },

    seats: {
      type: Number,
      min: [2, "Seats 2 dan kam bo'lishi mumkin emas"],
      max: [9, "Seats 9 dan ko'p bo'lishi mumkin emas"],
      default: 5
    },

    color: {
      type: String,
      required: [true, "Rang kiritilishi shart"],
      trim: true,
      lowercase: true
    },

    distance: {
      type: Number,
      min: [0, "Distance 0 dan kam bo'lishi mumkin emas"],
      default: 0
    },

    price: {
      type: Number,
      required: [true, "Narx kiritilishi shart"],
      min: [0, "Price 0 dan kam bo'lishi mumkin emas"]
    },

    tanirovka: {
      type: String,
      enum: {
        values: ["ha", "yo'q"],
        message: "Tanirovka faqat 'ha' yoki 'yo'q' bo'lishi mumkin"
      },
      default: "yo'q"
    },

    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Description maksimal 1000 belgidan oshmasligi kerak"]
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "Auth",
      required: [true, "Avtomobilni yaratgan foydalanuvchi kiritilishi shart"]
    },

    isActive: {
      type: Boolean,
      default: true
    },

    views: {
      type: Number,
      default: 0
    },

    // Like maydoni
    likes: [
      {
        user: { type: Schema.Types.ObjectId, ref: "Auth" },
        createdAt: { type: Date, default: Date.now }
      }
    ]
  },
  {
    timestamps: true,
    versionKey: false
  }
);

module.exports = model("Automobile", Automobile);
