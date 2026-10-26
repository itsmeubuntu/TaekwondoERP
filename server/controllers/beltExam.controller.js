const BeltExam = require("../models/beltExam");
const Student = require("../models/student");

// =========================
// Canonical belt progression — the single source of truth.
// Nothing else in the app hardcodes this order; every "next
// belt" calculation reads from this array.
// =========================
const BELT_ORDER = [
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
];

function getNextBelt(currentBelt) {
  const index = BELT_ORDER.indexOf(currentBelt);

  if (index === -1) {
    // Unknown/legacy belt value — default to the first belt
    return BELT_ORDER[0];
  }

  if (index === BELT_ORDER.length - 1) {
    // Already at the highest belt
    return null;
  }

  return BELT_ORDER[index + 1];
}

// =========================
// Preview the next eligible belt for a student, before
// scheduling an exam.
// =========================
exports.getNextEligibleBelt = async (req, res) => {
  try {
    const student = await Student.findById(req.params.studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const nextBelt = getNextBelt(student.belt);

    res.status(200).json({
      success: true,
      currentBelt: student.belt,
      nextBelt, // null if already at the highest belt
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Schedule a belt exam.
// targetBelt is always computed server-side from the
// student's current belt — never trusted from the client.
// =========================
exports.createExam = async (req, res) => {
  try {
    const { student, examDate, remarks } = req.body;

   if (!student || !examDate) {
      return res.status(400).json({
        success: false,
        message: "student and examDate are required",
      });
    }

    const parsedDate = new Date(examDate);
    const earliest = new Date("2015-01-01");
    const latest = new Date();
    latest.setFullYear(latest.getFullYear() + 1);

    if (isNaN(parsedDate) || parsedDate < earliest || parsedDate > latest) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid, realistic exam date.",
      });
    }

    const studentDoc = await Student.findById(student);

    if (!studentDoc) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const targetBelt = getNextBelt(studentDoc.belt);

    if (!targetBelt) {
      return res.status(400).json({
        success: false,
        message: `${studentDoc.fullName} has already reached the highest belt (Black).`,
      });
    }

    const existingPending = await BeltExam.findOne({
      student,
      result: "Pending",
    });

    if (existingPending) {
      return res.status(400).json({
        success: false,
        message: "This student already has a pending belt exam scheduled.",
      });
    }

    const exam = await BeltExam.create({
      student,
      currentBelt: studentDoc.belt,
      targetBelt,
      examDate,
      remarks,
    });

    res.status(201).json({
      success: true,
      exam,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Get all exams, newest exam date first
// =========================
// =========================
// Get all exams, newest exam date first
// =========================
exports.getExams = async (req, res) => {
  try {
    const exams = await BeltExam.find()
      .populate("student", "fullName belt admissionNo")
      .sort({ examDate: -1 });

    const validExams = [];

    for (const exam of exams) {
      if (!exam.student) {
        // Student was deleted, so delete this orphan exam too
        await BeltExam.findByIdAndDelete(exam._id);
      } else {
        validExams.push(exam);
      }
    }

    res.status(200).json({
      success: true,
      exams: validExams,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Update result (Pass / Fail / Pending)
// If Pass -> also promote the student's current belt
// =========================
exports.updateResult = async (req, res) => {
  try {
    const { result } = req.body;

    if (!["Pending", "Pass", "Fail"].includes(result)) {
      return res.status(400).json({
        success: false,
        message: "result must be Pending, Pass or Fail",
      });
    }

    const exam = await BeltExam.findByIdAndUpdate(
      req.params.id,
      { result },
      { new: true }
    );

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Exam not found",
      });
    }

    if (result === "Pass") {
      await Student.findByIdAndUpdate(exam.student, {
        belt: exam.targetBelt,
      });
    }

    res.status(200).json({
      success: true,
      exam,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Delete a scheduled exam
// =========================
exports.deleteExam = async (req, res) => {
  try {
    await BeltExam.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Exam deleted",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};