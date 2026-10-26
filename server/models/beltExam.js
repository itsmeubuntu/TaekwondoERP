const mongoose = require("mongoose");

const beltExamSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    currentBelt: {
      type: String,
      required: true,
    },

    targetBelt: {
      type: String,
      required: true,
    },

    examDate: {
      type: Date,
      required: true,
    },

    result: {
      type: String,
      enum: ["Pending", "Pass", "Fail"],
      default: "Pending",
    },

    remarks: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("BeltExam", beltExamSchema);