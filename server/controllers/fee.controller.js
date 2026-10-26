const Fee = require("../models/fee");
const Student = require("../models/student");
const FeeStructure = require("../models/feeStructure");

// =========================
// Generate the next receipt number, e.g. TKD-RCT-2026-000045
// Same "find last, increment" pattern used for Student IDs.
// =========================
async function generateReceiptNo() {
  const year = new Date().getFullYear();

  // Count-based sequence, scoped to this year, rather than parsing the
  // last document's string — immune to malformed/legacy receiptNo values.
  const countThisYear = await Fee.countDocuments({
    receiptNo: { $regex: `^TKD-RCT-${year}-` },
  });

  let nextSeq = countThisYear + 1;
  let receiptNo = `TKD-RCT-${year}-${String(nextSeq).padStart(6, "0")}`;

  // Extremely unlikely, but if this exact number somehow already exists
  // (e.g. a gap from a deleted record), keep incrementing until it's free.
  while (await Fee.exists({ receiptNo })) {
    nextSeq += 1;
    receiptNo = `TKD-RCT-${year}-${String(nextSeq).padStart(6, "0")}`;
  }

  return receiptNo;
}

// =========================
// Look up the correct fee amount for a student, based on their
// CURRENT belt and the fee type — this is the single source of
// truth for "how much should this cost", so the frontend never
// has to guess or hardcode a price.
// =========================
exports.getSuggestedAmount = async (req, res) => {
  try {
    const { studentId, feeType } = req.query;

    if (!studentId || !feeType) {
      return res.status(400).json({
        success: false,
        message: "studentId and feeType are required",
      });
    }

    const student = await Student.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const structure = await FeeStructure.findOne({ belt: student.belt });

    let amount = 0;

    if (structure) {
      if (feeType === "Admission") amount = structure.admissionFee;
      else if (feeType === "Monthly") amount = structure.monthlyFee;
      else if (feeType === "Exam") amount = structure.examFee;
      // "Other" has no structured price — admin enters it manually
    }

    res.status(200).json({
      success: true,
      belt: student.belt,
      feeType,
      amount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Record a fee payment (creates an invoice + payment in one entry)
// =========================
exports.createFee = async (req, res) => {
  try {
    const { student, feeType, totalAmount, discount, amount, month, remarks } =
      req.body;

    if (!student || !totalAmount || !month || amount === undefined || amount === "") {
      return res.status(400).json({
        success: false,
        message: "student, totalAmount, amount (paid), and month are required",
      });
    }

    const receiptNo = await generateReceiptNo();

    const dueAmount =
     Number(totalAmount) - Number(discount || 0) - Number(amount || 0);

    const fee = await Fee.create({
     student,
     receiptNo,
     feeType: feeType || "Monthly",
     totalAmount,
     discount: discount || 0,
     amount: amount || 0,
     dueAmount,
     month,
     remarks,
    });
    const populated = await fee.populate("student", "fullName belt admissionNo");

    res.status(201).json({
      success: true,
      fee: populated,
    });
  } catch (error) {
    console.error("Fee creation error:", error);
    res.status(500).json({
     success: false,
     message: error.message,
    });
  }
};

// =========================
// Get all fee records (newest first), with student populated
// =========================
exports.getFees = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(Number(page) || 1, 1);
    const limitNum = Math.max(Number(limit) || 20, 1);
    const skip = (pageNum - 1) * limitNum;

    const [fees, total] = await Promise.all([
      Fee.find()
        .populate("student", "fullName belt admissionNo")
        .sort({ paidOn: -1 })
        .skip(skip)
        .limit(limitNum),
      Fee.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      fees,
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
// Get a single fee record (for printing a receipt)
// =========================
exports.getFee = async (req, res) => {
  try {
    const fee = await Fee.findById(req.params.id).populate(
      "student",
      "fullName belt admissionNo phone"
    );

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fee record not found",
      });
    }

    res.status(200).json({
      success: true,
      fee,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Revenue + pending-fees summary for the Dashboard.
// Every number here is derived directly from stored Fee
// records — nothing is hardcoded.
// =========================
exports.getSummary = async (req, res) => {
  try {
    const fees = await Fee.find();

    const total = fees.reduce((sum, f) => sum + f.amount, 0);

    const currentMonth = new Date().toISOString().slice(0, 7); // "YYYY-MM"
    const todayStr = new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"

    const thisMonth = fees
      .filter((f) => f.month === currentMonth)
      .reduce((sum, f) => sum + f.amount, 0);

   const todayRevenue = fees
  .filter((f) => f.paidOn && f.paidOn.toISOString().slice(0, 10) === todayStr)
      .reduce((sum, f) => sum + f.amount, 0);

    const pendingRecords = fees.filter(
      (f) => f.month === currentMonth && f.dueAmount > 0
    );

    const pendingAmount = pendingRecords.reduce(
      (sum, f) => sum + f.dueAmount,
      0
    );

    const pendingStudentIds = new Set(
      pendingRecords.map((f) => String(f.student))
    );

    res.status(200).json({
      success: true,
      total,
      thisMonth,
      todayRevenue,
      pendingCount: pendingStudentIds.size,
      pendingAmount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Fee history for one student
// =========================
exports.getStudentFees = async (req, res) => {
  try {
    const fees = await Fee.find({ student: req.params.studentId }).sort({
      paidOn: -1,
    });

    res.status(200).json({
      success: true,
      fees,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Outstanding balance for one student, across all their fee
// records — used to show "Remaining Balance" before a new
// payment is recorded.
// =========================
exports.getStudentBalance = async (req, res) => {
  try {
    const fees = await Fee.find({ student: req.params.studentId });

    const totalDue = fees.reduce((sum, f) => sum + f.dueAmount, 0);
    const totalPaid = fees.reduce((sum, f) => sum + f.amount, 0);
    const totalBilled = fees.reduce((sum, f) => sum + f.totalAmount, 0);

    res.status(200).json({
      success: true,
      totalBilled,
      totalPaid,
      totalDue,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// =========================
// Monthly Payment Report
// =========================

// =========================
// Monthly Fee Report
// =========================
exports.getMonthlyReport = async (req, res) => {
  try {
    const month =
      req.query.month || new Date().toISOString().slice(0, 7);

    const fees = await Fee.find({ month })
      .populate("student", "fullName admissionNo belt")
      .sort({ paidOn: -1 });

    // Summary calculations
    const totalCollection = fees.reduce(
      (sum, fee) => sum + (fee.amount || 0),
      0
    );

    const totalBilled = fees.reduce(
      (sum, fee) => sum + (fee.totalAmount || 0),
      0
    );

    const pendingAmount = fees.reduce(
      (sum, fee) => sum + (fee.dueAmount || 0),
      0
    );

    const studentsPaid = new Set(
      fees
        .filter((fee) => fee.amount > 0)
        .map((fee) => fee.student?._id.toString())
    ).size;

    const pendingStudents = new Set(
      fees
        .filter((fee) => fee.dueAmount > 0)
        .map((fee) => fee.student?._id.toString())
    ).size;

    res.status(200).json({
      success: true,

      summary: {
        month,
        totalCollection,
        totalBilled,
        pendingAmount,
        studentsPaid,
        pendingStudents,
      },

      records: fees,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
const PDFDocument = require("pdfkit");
const { createObjectCsvWriter } = require("csv-writer");
const path = require("path");
const fs = require("fs");

// =========================
// Download a fee receipt as a PDF
// =========================
exports.downloadReceiptPdf = async (req, res) => {
  try {
    const fee = await Fee.findById(req.params.id).populate(
      "student",
      "fullName admissionNo belt phone"
    );

    if (!fee) {
      return res.status(404).json({
        success: false,
        message: "Fee record not found",
      });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${fee.receiptNo}.pdf`
    );

    const doc = new PDFDocument({ size: "A5", margin: 40 });
    doc.pipe(res);

    doc.fontSize(18).text("Taekwondo Academy", { align: "center" });
    doc.fontSize(11).fillColor("#666").text("Official Fee Receipt", {
      align: "center",
    });
    doc.moveDown(1.5);
    doc.fillColor("#000").fontSize(11);

    const row = (label, value) => {
      doc.text(`${label}:`, { continued: true, width: 150 });
      doc.text(`  ${value}`);
    };

    row("Receipt No.", fee.receiptNo);
    row("Student", fee.student?.fullName || "");
    row("Admission No.", fee.student?.admissionNo || "");
    row("Fee Type", fee.feeType);
    row("Billing Month", fee.month);
    row("Paid On", new Date(fee.paidOn).toLocaleDateString());
    doc.moveDown(0.5);
    row("Total Amount", `Rs. ${fee.totalAmount}`);
    row("Discount", `Rs. ${fee.discount}`);
    row("Amount Paid", `Rs. ${fee.amount}`);

    doc.moveDown(0.5);
    doc.fontSize(12).text(`Remaining Balance: Rs. ${fee.dueAmount}`, {
      underline: true,
    });

    doc.moveDown(2);
    doc
      .fontSize(9)
      .fillColor("#888")
      .text("This is a computer-generated receipt.", { align: "center" });

    doc.end();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Download monthly fee report as CSV
// =========================
exports.downloadMonthlyReportCsv = async (req, res) => {
  try {
    const month =
      req.query.month || new Date().toISOString().slice(0, 7);

    const fees = await Fee.find({ month })
      .populate("student", "fullName admissionNo belt")
      .sort({ paidOn: -1 });

    if (fees.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No fee records found for the requested month",
      });
    }

    const csvFileName = `Fee_Report_${month}.csv`;
    const csvFilePath = path.join(process.cwd(), "uploads", csvFileName);

    // Ensure uploads directory exists
    if (!fs.existsSync(path.join(process.cwd(), "uploads"))) {
      fs.mkdirSync(path.join(process.cwd(), "uploads"), { recursive: true });
    }

    const records = fees.map((fee) => ({
      "Receipt No.": fee.receiptNo,
      "Student Name": fee.student?.fullName || "",
      "Admission No.": fee.student?.admissionNo || "",
      Belt: fee.student?.belt || "",
      "Fee Type": fee.feeType,
      "Billing Month": fee.month,
      "Total Amount": fee.totalAmount,
      Discount: fee.discount,
      "Amount Paid": fee.amount,
      "Due Amount": fee.dueAmount,
      "Paid On": fee.paidOn ? new Date(fee.paidOn).toLocaleDateString() : "Not Paid",
      Remarks: fee.remarks || "",
    }));

    const csvWriter = createObjectCsvWriter({
      path: csvFilePath,
      header: [
        { id: "Receipt No.", title: "Receipt No." },
        { id: "Student Name", title: "Student Name" },
        { id: "Admission No.", title: "Admission No." },
        { id: "Belt", title: "Belt" },
        { id: "Fee Type", title: "Fee Type" },
        { id: "Billing Month", title: "Billing Month" },
        { id: "Total Amount", title: "Total Amount" },
        { id: "Discount", title: "Discount" },
        { id: "Amount Paid", title: "Amount Paid" },
        { id: "Due Amount", title: "Due Amount" },
        { id: "Paid On", title: "Paid On" },
        { id: "Remarks", title: "Remarks" },
      ],
    });

    await csvWriter.writeRecords(records);

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${csvFileName}`
    );

    res.sendFile(csvFilePath, (err) => {
      if (err) {
        console.error("Error sending file:", err);
      }
      // Clean up: delete the file after sending
      fs.unlink(csvFilePath, (unlinkErr) => {
        if (unlinkErr) console.error("Error deleting file:", unlinkErr);
      });
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Download monthly fee report as PDF
// =========================
exports.downloadMonthlyReportPdf = async (req, res) => {
  try {
    const month =
      req.query.month || new Date().toISOString().slice(0, 7);

    const fees = await Fee.find({ month })
      .populate("student", "fullName admissionNo belt")
      .sort({ paidOn: -1 });

    if (fees.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No fee records found for the requested month",
      });
    }

    // Summary calculations
    const totalCollection = fees.reduce(
      (sum, fee) => sum + (fee.amount || 0),
      0
    );

    const totalBilled = fees.reduce(
      (sum, fee) => sum + (fee.totalAmount || 0),
      0
    );

    const pendingAmount = fees.reduce(
      (sum, fee) => sum + (fee.dueAmount || 0),
      0
    );

    const studentsPaid = new Set(
      fees
        .filter((fee) => fee.amount > 0)
        .map((fee) => fee.student?._id.toString())
    ).size;

    const pendingStudents = new Set(
      fees
        .filter((fee) => fee.dueAmount > 0)
        .map((fee) => fee.student?._id.toString())
    ).size;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=Fee_Report_${month}.pdf`
    );

    const doc = new PDFDocument({ margin: 40 });
    doc.pipe(res);

    // Header
    doc.fontSize(20).text("Taekwondo Academy", { align: "center" });
    doc.fontSize(14).text("Monthly Fee Report", { align: "center" });
    doc.fontSize(11).fillColor("#666").text(`For Month: ${month}`, {
      align: "center",
    });
    doc.moveDown(1);

    // Summary Section
    doc.fillColor("#000").fontSize(12).text("Summary", { underline: true });
    doc.fontSize(10);
    doc.text(`Total Billed: Rs. ${totalBilled}`);
    doc.text(`Total Collection: Rs. ${totalCollection}`);
    doc.text(`Pending Amount: Rs. ${pendingAmount}`);
    doc.text(`Students Paid: ${studentsPaid}`);
    doc.text(`Students with Pending: ${pendingStudents}`);
    doc.moveDown(1);

    // Table Header
    doc.fontSize(10).text("Detailed Fee Records", { underline: true });
    doc.moveDown(0.5);

    const tableTop = doc.y;
    const col1 = 30;
    const col2 = 120;
    const col3 = 200;
    const col4 = 280;
    const col5 = 360;
    const col6 = 440;

    // Header row
    doc.fontSize(9).font("Helvetica-Bold");
    doc.text("Receipt No.", col1, tableTop);
    doc.text("Student", col2, tableTop);
    doc.text("Admission No.", col3, tableTop);
    doc.text("Total", col4, tableTop);
    doc.text("Paid", col5, tableTop);
    doc.text("Due", col6, tableTop);

    doc.font("Helvetica").moveTo(col1, tableTop + 15).lineTo(510, tableTop + 15).stroke();

    // Data rows
    let yPos = tableTop + 25;
    const pageHeight = doc.page.height;
    const bottomMargin = 50;

    for (const fee of fees) {
      if (yPos > pageHeight - bottomMargin) {
        doc.addPage();
        yPos = 40;
        // Repeat header on new page
        doc.fontSize(9).font("Helvetica-Bold");
        doc.text("Receipt No.", col1, yPos);
        doc.text("Student", col2, yPos);
        doc.text("Admission No.", col3, yPos);
        doc.text("Total", col4, yPos);
        doc.text("Paid", col5, yPos);
        doc.text("Due", col6, yPos);
        doc.font("Helvetica").moveTo(col1, yPos + 15).lineTo(510, yPos + 15).stroke();
        yPos += 25;
      }

      doc.fontSize(8).font("Helvetica");
      doc.text(fee.receiptNo, col1, yPos);
      doc.text(fee.student?.fullName || "", col2, yPos);
      doc.text(fee.student?.admissionNo || "", col3, yPos);
      doc.text(`Rs. ${fee.totalAmount}`, col4, yPos);
      doc.text(`Rs. ${fee.amount}`, col5, yPos);
      doc.text(`Rs. ${fee.dueAmount}`, col6, yPos);
      yPos += 20;
    }

    // Footer
    doc.moveDown(2);
    doc.fontSize(9).fillColor("#888").text("This is a computer-generated report.", {
      align: "center",
    });
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, {
      align: "center",
    });

    doc.end();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};