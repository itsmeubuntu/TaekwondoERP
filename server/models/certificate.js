const mongoose = require("mongoose");

const certificateSchema = new mongoose.Schema(
  {
    certificateNo: {
      type: String,
      unique: true,
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    beltExam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BeltExam",
      required: true,
    },

    belt: {
      type: String,
      required: true,
    },

    issueDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Certificate", certificateSchema);