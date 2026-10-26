const Registration = require("../models/registration");
const Student = require("../models/student");
const User = require("../models/user");
const bcrypt = require("bcrypt");

// =========================
// PUBLIC: submit a self-registration application.
// Creates a Pending Registration only — no Student or User
// record exists yet, so the applicant cannot log in.
// =========================
exports.submitRegistration = async (req, res) => {
  try {
    const body = req.body;

    if (!body.firstName || !body.lastName || !body.gender || !body.phone) {
      return res.status(400).json({
        success: false,
        message: "First name, last name, gender and phone are required.",
      });
    }
body.email = String(body.email || "").toLowerCase().trim();

    if (!body.email) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    if (!body.password || body.password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    if (body.password !== body.confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Password and confirm password do not match.",
      });
    }

    const termsAccepted = body.termsAccepted === "true" || body.termsAccepted === true;

    if (!termsAccepted) {
      return res.status(400).json({
        success: false,
        message: "You must accept the Terms & Conditions to register.",
      });
    }

    const email = body.email.toLowerCase().trim();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const existingRegistration = await Registration.findOne({
      email,
      status: "Pending",
    });
    if (existingRegistration) {
      return res.status(400).json({
        success: false,
        message: "A pending registration with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(body.password, 10);

    const registrationData = {
      firstName: body.firstName,
      middleName: body.middleName || "",
      lastName: body.lastName,
      gender: body.gender,
      dob: body.dob || undefined,
      bloodGroup: body.bloodGroup || "",
      nationality: body.nationality || "Nepali",
      citizenshipNo: body.citizenshipNo || "",
      email,
      phone: body.phone,
      permanentAddress: body.permanentAddress || "",
      currentAddress: body.currentAddress || "",
      district: body.district || "",
      municipality: body.municipality || "",
      ward: body.ward || "",
      fatherName: body.fatherName || "",
      motherName: body.motherName || "",
      guardianName: body.guardianName || "",
      guardianPhone: body.guardianPhone || "",
      guardianRelation: body.guardianRelation || "",
      allergies: body.allergies || "",
      medicalCondition: body.medicalCondition || "",
      emergencyContact: body.emergencyContact || "",
      emergencyPhone: body.emergencyPhone || "",
      belt: body.belt || "White",
      instructor: body.instructor || "",
      previousAcademy: body.previousAcademy || "",
      branch: body.branch || "",
      username: body.username || "",
      password: hashedPassword,
      termsAccepted: true,
      signature: body.signature || "",
      agreementDate: new Date(),
      status: "Pending",
    };

    if (req.file) {
      registrationData.photo = `/uploads/students/${req.file.filename}`;
    }

    const registration = await Registration.create(registrationData);

    res.status(201).json({
      success: true,
      message:
        "Registration submitted successfully. An administrator will review your application.",
      registrationId: registration._id,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// ADMIN/INSTRUCTOR: list registrations with search, status
// filter, and pagination.
// =========================
exports.getRegistrations = async (req, res) => {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;

    const filter = {};

    if (status && status !== "All") {
      filter.status = status;
    }

    if (search) {
      const regex = new RegExp(search, "i");
      filter.$or = [
        { firstName: regex },
        { lastName: regex },
        { email: regex },
        { phone: regex },
      ];
    }

    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.max(Number(limit) || 10, 1);
    const skip = (pageNum - 1) * limitNum;

    const [registrations, total] = await Promise.all([
      Registration.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Registration.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      registrations,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// ADMIN/INSTRUCTOR: get a single registration (detail view)
// =========================
exports.getRegistration = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: "Registration not found",
      });
    }

    res.status(200).json({
      success: true,
      registration,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// ADMIN ONLY: approve a registration.
// Creates the Student record, creates the User login (reusing
// the already-hashed password from registration — never
// re-prompt or re-generate it), links the two together.
// =========================
exports.approveRegistration = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: "Registration not found",
      });
    }

    if (registration.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: `This registration has already been ${registration.status.toLowerCase()}.`,
      });
    }

    const existingUser = await User.findOne({ email: registration.email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message:
          "An account with this email already exists — cannot approve.",
      });
    }

    // ---- Generate Student ID / Admission Number (same scheme as manual Add Student) ----
    const lastStudent = await Student.findOne().sort({ createdAt: -1 });

    const nextId =
      lastStudent && !isNaN(lastStudent.studentId)
        ? Number(lastStudent.studentId) + 1
        : 1;

    const year = new Date().getFullYear();

    const fullName = [
      registration.firstName,
      registration.middleName,
      registration.lastName,
    ]
      .filter(Boolean)
      .join(" ");

    const student = await Student.create({
      studentId: String(nextId),
      admissionNo: `TKD-${year}-${String(nextId).padStart(4, "0")}`,
      fullName,
      gender: registration.gender,
      dob: registration.dob,
      bloodGroup: registration.bloodGroup,
      nationality: registration.nationality,
      citizenshipNo: registration.citizenshipNo,
      email: registration.email,
      phone: registration.phone,
      photo: registration.photo,
      permanentAddress: registration.permanentAddress,
      currentAddress: registration.currentAddress,
      district: registration.district,
      municipality: registration.municipality,
      ward: registration.ward,
      fatherName: registration.fatherName,
      motherName: registration.motherName,
      guardianName: registration.guardianName,
      guardianPhone: registration.guardianPhone,
      guardianRelation: registration.guardianRelation,
      allergies: registration.allergies,
      medicalCondition: registration.medicalCondition,
      emergencyContact: registration.emergencyContact,
      emergencyPhone: registration.emergencyPhone,
      previousAcademy: registration.previousAcademy,
      branch: registration.branch,
      belt: registration.belt || "White",
      instructor: registration.instructor,
      joinDate: new Date(),
      agreed: true,
      agreementDate: registration.agreementDate || registration.createdAt,
      status: "Active",
    });

    const user = await User.create({
      fullName,
      email: registration.email,
      password: registration.password, // already hashed at submission time
      role: "student",
      linkedStudent: student._id,
      status: "active",
    });

    registration.status = "Approved";
    registration.reviewedBy = req.user.id;
    registration.createdStudent = student._id;
    registration.createdUser = user._id;
    await registration.save();

    res.status(200).json({
      success: true,
      message: "Registration approved. Student and login account created.",
      student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// ADMIN ONLY: reject a registration.
// =========================
exports.rejectRegistration = async (req, res) => {
  try {
    const registration = await Registration.findById(req.params.id);

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: "Registration not found",
      });
    }

    if (registration.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: `This registration has already been ${registration.status.toLowerCase()}.`,
      });
    }

    registration.status = "Rejected";
    registration.rejectionReason = req.body.reason || "";
    registration.reviewedBy = req.user.id;
    await registration.save();

    res.status(200).json({
      success: true,
      message: "Registration rejected.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// ADMIN ONLY: delete a registration record
// =========================
exports.deleteRegistration = async (req, res) => {
  try {
    await Registration.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Registration deleted",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};