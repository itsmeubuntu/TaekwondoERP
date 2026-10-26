const Student = require("../models/student");
const User = require("../models/user");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

// @desc    Create a new student with an auto-incremented studentId.
//          Also auto-creates a "student" login account if an email
//          is provided, so the Add Student page always produces a
//          usable Student Portal login (per the ERP requirements).
// @route   POST /api/students
// @access  Private (admin, instructor)
exports.createStudent = async (req, res) => {
  try {
    const lastStudent = await Student.findOne().sort({ createdAt: -1 });

    const nextId =
      lastStudent && !isNaN(lastStudent.studentId)
        ? Number(lastStudent.studentId) + 1
        : 1;

    const year = new Date().getFullYear();

    const studentData = {
      ...req.body,
      studentId: String(nextId),
      admissionNo: `TKD-${year}-${String(nextId).padStart(4, "0")}`,
    };

    // multipart/form-data sends booleans as strings — convert explicitly
    if (req.body.agreed !== undefined) {
      studentData.agreed = req.body.agreed === "true" || req.body.agreed === true;
    }

    if (req.file) {
      studentData.photo = `/uploads/students/${req.file.filename}`;
    }

    const newStudent = await Student.create(studentData);

    let credentials = null;

    // Auto-create a Student Portal login if an email was given and
    // no account already uses it.
    if (studentData.email) {
      const existingUser = await User.findOne({ email: studentData.email });

      if (!existingUser) {
        const tempPassword = crypto.randomBytes(4).toString("hex");
        const hashedPassword = await bcrypt.hash(tempPassword, 10);

        const user = await User.create({
          fullName: newStudent.fullName,
          email: studentData.email,
          password: hashedPassword,
          role: "student",
          linkedStudent: newStudent._id,
          status: "active",
        });

        credentials = {
          email: user.email,
          tempPassword,
        };
      }
    }

    res.status(201).json({
      success: true,
      message: "Student registered successfully",
      student: newStudent,
      credentials, // null if no email was given or email was already in use
    });
  } catch (error) {
    console.error("Error creating student:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all students
// @route   GET /api/students
// @access  Private
exports.getStudent = async (req, res) => {
  try {
    // Students/parents may only view their own linked student record.
    if (
      (req.user.role === "student" || req.user.role === "parent") &&
      String(req.user.linkedStudent) !== req.params.id
    ) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to view this student.",
      });
    }

    const { page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.max(Number(limit) || 20, 1);
    const skip = (pageNum - 1) * limitNum;

    const [students, total] = await Promise.all([
      Student.find().sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Student.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      students,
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

// @desc    Get one student
// @route   GET /api/students/:id
// @access  Private
exports.getStudents = async (req, res) => {
  try {
    // Students/parents may only see their own linked student record —
    // not the entire roster. Admin/instructor see everyone.
    if (req.user.role === "student" || req.user.role === "parent") {
      const students = req.user.linkedStudent
        ? await Student.find({ _id: req.user.linkedStudent })
        : [];

      return res.status(200).json({
        success: true,
        students,
      });
    }

    const students = await Student.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      students,
    });
  } catch (error) {
    console.error("Error fetching students:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// @desc    Update a student
// @route   PUT /api/students/:id
// @access  Private
exports.updateStudent = async (req, res) => {
  try {
    const updateData = { ...req.body };

    if (req.body.agreed !== undefined) {
      updateData.agreed = req.body.agreed === "true" || req.body.agreed === true;
    }

    if (req.file) {
      updateData.photo = `/uploads/students/${req.file.filename}`;
    }

    const student = await Student.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });

    res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete a student
// @route   DELETE /api/students/:id
// @access  Private
exports.deleteStudent = async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Student Deleted",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};