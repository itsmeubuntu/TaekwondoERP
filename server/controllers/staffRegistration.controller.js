const StaffRegistration = require("../models/staffRegistration");
const User = require("../models/user");
const bcrypt = require("bcrypt");

// PUBLIC: apply for an Admin or Instructor account.
exports.submitStaffRegistration = async (req, res) => {
  try {
    const { firstName, middleName, lastName, phone, password, requestedRole } =
      req.body;
    const email = String(req.body.email || "").toLowerCase().trim();

    if (!firstName || !lastName || !phone || !email || !password || !requestedRole) {
      return res.status(400).json({
        success: false,
        message:
          "firstName, lastName, phone, email, password and requestedRole are required",
      });
    }

    if (!["admin", "instructor"].includes(requestedRole)) {
      return res.status(400).json({
        success: false,
        message: "requestedRole must be 'admin' or 'instructor'",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "An account with this email already exists",
      });
    }

    const existingRequest = await StaffRegistration.findOne({
      email,
      status: "Pending",
    });
    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: "A pending application already exists for this email",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const request = await StaffRegistration.create({
      firstName,
      middleName,
      lastName,
      phone,
      email,
      password: hashedPassword,
      requestedRole,
    });

    res.status(201).json({
      success: true,
      message: "Application submitted. A super admin will review it shortly.",
      request,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// SUPER ADMIN: list all staff applications, newest first.
exports.getStaffRegistrations = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.max(Number(limit) || 20, 1);
    const skip = (pageNum - 1) * limitNum;

    const [requests, total] = await Promise.all([
      StaffRegistration.find()
        .populate("reviewedBy", "fullName")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      StaffRegistration.countDocuments(),
    ]);

    res.status(200).json({ success: true, requests, total, page: pageNum, totalPages: Math.ceil(total / limitNum) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// SUPER ADMIN / ADMIN: approve — creates the real User account.
exports.approveStaffRegistration = async (req, res) => {
  try {
    const request = await StaffRegistration.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }

    if (request.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: `This application was already ${request.status.toLowerCase()}`,
      });
    }

    if (!request.password) {
      return res.status(400).json({
        success: false,
        message:
          "This application is missing a stored password and cannot be approved. Delete it and ask the applicant to submit again.",
      });
    }

    const fullName = [request.firstName, request.middleName, request.lastName]
      .filter(Boolean)
      .join(" ");

    const user = await User.create({
      fullName,
      email: request.email,
      phone: request.phone,
      password: request.password, // already hashed at submission
      role: request.requestedRole,
    });

    request.status = "Approved";
    request.reviewedBy = req.user.id;
    request.createdUser = user._id;
    await request.save();

    res.status(200).json({ success: true, message: "Approved", request });
  } catch (error) {
    console.error("approveStaffRegistration error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
// SUPER ADMIN: reject.
exports.rejectStaffRegistration = async (req, res) => {
  try {
    const request = await StaffRegistration.findById(req.params.id).select("+password");

    if (!request) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }

    request.status = "Rejected";
    request.rejectionReason = req.body.reason || "";
    request.reviewedBy = req.user.id;
    await request.save();

    res.status(200).json({ success: true, message: "Rejected", request });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};