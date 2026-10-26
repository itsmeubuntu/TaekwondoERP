const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema(
  {
    // ==========================
    // Identity
    // ==========================
    firstName: { type: String, required: true, trim: true },
    middleName: { type: String, default: "" },
    lastName: { type: String, required: true, trim: true },

    gender: {
      type: String,
      enum: ["Male", "Female"],
      required: true,
    },

    dob: Date,
    bloodGroup: String,
    nationality: { type: String, default: "Nepali" },
    citizenshipNo: String,

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    phone: { type: String, required: true },
    photo: { type: String, default: "" },

    // ==========================
    // Address
    // ==========================
    permanentAddress: String,
    currentAddress: String,
    district: String,
    municipality: String,
    ward: String,

    // ==========================
    // Guardian
    // ==========================
    fatherName: String,
    motherName: String,
    guardianName: String,
    guardianPhone: String,
    guardianRelation: String,

    // ==========================
    // Medical
    // ==========================
    allergies: String,
    medicalCondition: String,
    emergencyContact: String,
    emergencyPhone: String,

    // ==========================
    // Academy
    // ==========================
    belt: { type: String, default: "White" },
    instructor: String,
    previousAcademy: String,
    branch: String, // preferred branch
    // ==========================
    // Account credentials (for the login created on approval)
    // ==========================
    username: { type: String, default: "" },

    password: {
      type: String,
      required: true, // stored already-hashed
    },

    termsAccepted: {
      type: Boolean,
      required: true,
      default: false,
    },
    signature: { type: String, default: "" },
    agreementDate: { type: Date },

    // ==========================
    // Workflow status
    // ==========================
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected"],
      default: "Pending",
    },

    rejectionReason: { type: String, default: "" },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    createdStudent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      default: null,
    },

    createdUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Registration", registrationSchema);