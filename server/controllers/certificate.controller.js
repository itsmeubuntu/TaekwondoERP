const PDFDocument = require("pdfkit");
const Certificate = require("../models/certificate");
const BeltExam = require("../models/beltExam");
const Student = require("../models/student");

// =========================
// Generate the next certificate number, e.g. TKD-CERT-2026-000012
// =========================
async function generateCertificateNo() {
  const year = new Date().getFullYear();

  const last = await Certificate.findOne().sort({ createdAt: -1 });

  let nextSeq = 1;

  if (last && last.certificateNo) {
    const parts = last.certificateNo.split("-");
    const lastSeq = Number(parts[parts.length - 1]);
    if (!isNaN(lastSeq)) {
      nextSeq = lastSeq + 1;
    }
  }

  return `TKD-CERT-${year}-${String(nextSeq).padStart(6, "0")}`;
}

// =========================
// Generate (or re-fetch) a certificate for a passed belt exam,
// and stream back the PDF.
// =========================
exports.generateCertificate = async (req, res) => {
  try {
    console.log("Certificate Request:", req.params.examId);

    const exam = await BeltExam.findById(req.params.examId).populate("student");

    console.log("Exam:", exam);

    if (!exam) {
      return res.status(404).json({
        success: false,
        message: "Exam not found",
      });
    }

    if (!exam.student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    if (exam.result !== "Pass") {
      return res.status(400).json({
        success: false,
        message: "Student has not passed.",
      });
    }

    let certificate = await Certificate.findOne({
      beltExam: exam._id,
    });

    if (!certificate) {
      certificate = await Certificate.create({
        certificateNo: await generateCertificateNo(),
        student: exam.student._id,
        beltExam: exam._id,
        belt: exam.targetBelt,
      });
    }

    const doc = new PDFDocument({
      layout: "landscape",
      size: "A4",
      margin: 40,
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=${certificate.certificateNo}.pdf`
    );

    doc.pipe(res);

    doc
      .fontSize(30)
      .fillColor("blue")
      .text("TAEKWONDO CERTIFICATE", {
        align: "center",
      });

    doc.moveDown();

    doc
      .fontSize(18)
      .fillColor("black")
      .text("This is to certify that", {
        align: "center",
      });

    doc.moveDown();

    doc
      .fontSize(26)
      .fillColor("red")
      .text(exam.student.fullName, {
        align: "center",
      });

    doc.moveDown();

    doc
      .fontSize(18)
      .fillColor("black")
      .text(
        `has successfully passed the examination and has been promoted to ${exam.targetBelt} Belt.`,
        {
          align: "center",
        }
      );

    doc.moveDown(2);

    doc.text(
      `Exam Date: ${new Date(exam.examDate).toLocaleDateString()}`,
      {
        align: "center",
      }
    );

    doc.text(
      `Certificate No: ${certificate.certificateNo}`,
      {
        align: "center",
      }
    );

    doc.end();
  } catch (err) {

    console.log("============== ERROR ==============");
    console.log(err);
    console.log(err.message);
    console.log(err.stack);
    console.log("===================================");

    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

// =========================
// List all certificates issued (for the Dashboard count / a
// future Certificates page)
// =========================
exports.getCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find()
      .populate("student", "fullName admissionNo")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      certificates,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};