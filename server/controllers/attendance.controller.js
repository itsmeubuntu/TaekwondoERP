const Attendance = require("../models/attendance");
const Student = require("../models/student");

// =========================
// Mark/Update attendance for a given date (bulk)
// body: { date: "2026-07-02", records: [{ student: id, status: "Present" }, ...] }
// =========================
exports.markAttendance = async (req, res) => {
  try {
    const { date, records } = req.body;

    if (!date || !Array.isArray(records)) {
      return res.status(400).json({
        success: false,
        message: "date and records[] are required",
      });
    }

    const results = await Promise.all(
      records.map((r) =>
        Attendance.findOneAndUpdate(
          { student: r.student, date },
          { student: r.student, date, status: r.status },
          { upsert: true, new: true }
        )
      )
    );

    res.status(200).json({
      success: true,
      records: results,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Get attendance for a specific date, joined with all students
// =========================
exports.getAttendanceByDate = async (req, res) => {
  try {
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: "date query param is required",
      });
    }

    const students = await Student.find().sort({ fullName: 1 });
    const records = await Attendance.find({ date });

    const merged = students.map((student) => {
      const record = records.find(
        (r) => r.student.toString() === student._id.toString()
      );

      return {
        student: {
          _id: student._id,
          fullName: student.fullName,
          belt: student.belt,
        },
        status: record ? record.status : null,
      };
    });

    res.status(200).json({
      success: true,
      date,
      attendance: merged,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Get attendance history for one student
// =========================
exports.getStudentAttendance = async (req, res) => {
  try {
    const records = await Attendance.find({
      student: req.params.studentId,
    }).sort({ date: -1 });

    res.status(200).json({
      success: true,
      records,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Monthly report: present/absent/late counts + attendance
// percentage per student for a given billing month.
//
// Business rule (documented, not hardcoded per-student): a
// "Late" mark still counts as attended for percentage purposes,
// since the student did show up.
// =========================
exports.getMonthlyReport = async (req, res) => {
  try {
    const { month } = req.query; // "YYYY-MM"

    if (!month) {
      return res.status(400).json({
        success: false,
        message: "month query param (YYYY-MM) is required",
      });
    }

    const students = await Student.find().sort({ fullName: 1 });

    const records = await Attendance.find({
      date: { $regex: `^${month}` },
    });

    const report = students.map((student) => {
      const studentRecords = records.filter(
        (r) => r.student.toString() === student._id.toString()
      );

      const present = studentRecords.filter((r) => r.status === "Present").length;
      const absent = studentRecords.filter((r) => r.status === "Absent").length;
      const late = studentRecords.filter((r) => r.status === "Late").length;

      const totalMarked = present + absent + late;
      const attendedDays = present + late;

      const percentage =
        totalMarked > 0 ? Number(((attendedDays / totalMarked) * 100).toFixed(1)) : 0;

      return {
        student: {
          _id: student._id,
          fullName: student.fullName,
          admissionNo: student.admissionNo,
          belt: student.belt,
        },
        present,
        absent,
        late,
        totalMarked,
        percentage,
      };
    });

    res.status(200).json({
      success: true,
      month,
      report,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Attendance summary for a single student (all-time or by month)
// =========================
exports.getStudentSummary = async (req, res) => {
  try {
    const { month } = req.query;

    const filter = { student: req.params.studentId };
    if (month) {
      filter.date = { $regex: `^${month}` };
    }

    const records = await Attendance.find(filter);

    const present = records.filter((r) => r.status === "Present").length;
    const absent = records.filter((r) => r.status === "Absent").length;
    const late = records.filter((r) => r.status === "Late").length;

    const totalMarked = present + absent + late;
    const attendedDays = present + late;

    const percentage =
      totalMarked > 0 ? Number(((attendedDays / totalMarked) * 100).toFixed(1)) : 0;

    res.status(200).json({
      success: true,
      present,
      absent,
      late,
      totalMarked,
      percentage,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};