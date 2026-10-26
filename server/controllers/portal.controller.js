const Student = require("../models/student");
const Attendance = require("../models/attendance");
const Fee = require("../models/fee");
const BeltExam = require("../models/beltExam");
const Certificate = require("../models/certificate");

// =========================
// Combined read-only summary for the logged-in student/parent.
// Everything is scoped to req.user.linkedStudent — a portal
// account can never see another student's data.
// =========================
exports.getMyPortalData = async (req, res) => {
  try {
    if (!req.user.linkedStudent) {
      return res.status(403).json({
        success: false,
        message: "This account is not linked to a student record.",
      });
    }

    const studentId = req.user.linkedStudent;

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Linked student record not found.",
      });
    }

    const attendanceRecords = await Attendance.find({ student: studentId });

    const present = attendanceRecords.filter((a) => a.status === "Present").length;
    const absent = attendanceRecords.filter((a) => a.status === "Absent").length;
    const late = attendanceRecords.filter((a) => a.status === "Late").length;
    const totalMarked = present + absent + late;
    const attendancePercentage =
      totalMarked > 0
        ? Number((((present + late) / totalMarked) * 100).toFixed(1))
        : 0;

    const fees = await Fee.find({ student: studentId }).sort({ paidOn: -1 });
    const totalDue = fees.reduce((sum, f) => sum + f.dueAmount, 0);
    const totalPaid = fees.reduce((sum, f) => sum + f.amount, 0);

    const beltExams = await BeltExam.find({ student: studentId }).sort({
      examDate: -1,
    });

    const certificates = await Certificate.find({ student: studentId }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      student,
      attendance: {
        present,
        absent,
        late,
        totalMarked,
        percentage: attendancePercentage,
      },
      fees: {
        totalDue,
        totalPaid,
        history: fees,
      },
      beltExams,
      certificates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};