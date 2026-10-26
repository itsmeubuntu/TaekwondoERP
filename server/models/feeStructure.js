const mongoose = require("mongoose");

const feeStructureSchema = new mongoose.Schema(
  {
    belt: {
      type: String,
      required: true,
      unique: true,
      enum: [
        "White",
        "Yellow",
        "Yellow-Green",
        "Green",
        "Green-Blue",
        "Blue",
        "Blue-Red",
        "Red",
        "Red-Black",
        "Black",
      ],
    },

    admissionFee: { type: Number, default: 0 },
    monthlyFee: { type: Number, default: 0 },
    examFee: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("FeeStructure", feeStructureSchema);