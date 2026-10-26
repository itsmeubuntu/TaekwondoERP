const mongoose = require("mongoose");

const feeSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    receiptNo: {
      type: String,
      unique: true,
      required: true,
    },

    feeType: {
      type: String,
      enum: ["Admission", "Monthly", "Exam", "Other"],
      default: "Monthly",
    },

    totalAmount: {
      type: Number,
      required: true,
    },

    discount: {
      type: Number,
      default: 0,
    },

    amount: {
      // Amount Paid
      type: Number,
      required: true,
    },

    dueAmount: {
      type: Number,
      default: 0,
    },

    month: {
      type: String, // Example: 2026-07
      required: true,
    },

    paidOn: {
      type: Date,
      default: Date.now,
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

// Automatically calculate due amount
feeSchema.pre("save", async function () {
  this.dueAmount = Math.max(
    (this.totalAmount || 0) -
      (this.discount || 0) -
      (this.amount || 0),
    0
  );
});

module.exports = mongoose.model("Fee", feeSchema);