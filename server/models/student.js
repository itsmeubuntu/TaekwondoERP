const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    // ==========================
    // Student Identity
    // ==========================
    studentId: {
      type: String,
      unique: true,
    },

    admissionNo: {
  type: String,
  unique: true,
  required: true,
},

    // ==========================
    // Personal Information
    // ==========================
    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    nepaliName: {
      type: String,
      default: "",
    },

    gender: {
      type: String,
      enum: ["Male", "Female"],
      required: true,
    },

    dob: Date,

    bloodGroup: String,

    nationality: {
      type: String,
      default: "Nepali",
    },

    citizenshipNo: String,

    email: String,

    phone: {
      type: String,
      required: true,
    },

    photo: {
      type: String,
      default: "",
    },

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
    // Taekwondo
    // ==========================
    belt: {
      type: String,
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
      default: "White",
    },

    joinDate: {
      type: Date,
      default: Date.now,
    },

    instructor: String,

    branch: String,

    previousAcademy: String,

    // ==========================
    // Agreement
    // ==========================
    agreed: {
      type: Boolean,
      default: false,
    },

    agreementDate: Date,

    // ==========================
    // Status
    // ==========================
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Student", studentSchema);