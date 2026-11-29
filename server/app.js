const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const path = require("path");

const { generalLimiter } = require("./middleware/rateLimiter");

const authRoutes = require("./routes/auth.routes");
const studentRoutes = require("./routes/student.routes");
const attendanceRoutes = require("./routes/attendance.routes");
const feeRoutes = require("./routes/fee.routes");
const feeStructureRoutes = require("./routes/feeStructure.routes");
const beltExamRoutes = require("./routes/beltExam.routes");
const certificateRoutes = require("./routes/certificate.routes");
const portalRoutes = require("./routes/portal.routes");
const noticeRoutes = require("./routes/notice.routes");
const registrationRoutes = require("./routes/registration.routes");
const notificationRoutes = require("./routes/notification.routes");
const userRoutes = require("./routes/user.routes");
const staffRegistrationRoutes = require("./routes/staffRegistration.routes");
const auditLogRoutes = require("./routes/auditLog.routes");

const app = express();

// Render/Vercel sit behind a proxy: without this every user shares one IP,
// so rate limits and audit-log IPs would be wrong.
app.set("trust proxy", 1);

// Allow the Vercel frontend to display images served from /uploads.
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  : [];

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

app.use(morgan("dev"));

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api", generalLimiter);

// ========================================
// API ROUTES
// ========================================

app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/fees", feeRoutes);
app.use("/api/fee-structure", feeStructureRoutes);
app.use("/api/belt-exams", beltExamRoutes);
app.use("/api/certificates", certificateRoutes);
app.use("/api/portal", portalRoutes);
app.use("/api/notices", noticeRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/users", userRoutes);
app.use("/api/staff-registrations", staffRegistrationRoutes);
app.use("/api/audit-logs", auditLogRoutes);

// ========================================
// HEALTH / ROOT ROUTE
// ========================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Taekwondo ERP API 🚀",
    version: "1.0.0",
  });
});

// ========================================
// GLOBAL ERROR HANDLER
// ========================================

app.use((err, req, res, next) => {
  console.error("API Error:", err);

  // CORS error
  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({
      success: false,
      message: "This origin is not allowed to access the API.",
    });
  }

  // Multer upload error
  if (err.name === "MulterError") {
    return res.status(400).json({
      success: false,
      message: "File upload failed. Please check the file and try again.",
    });
  }

  const statusCode =
    Number.isInteger(err.status) &&
    err.status >= 400 &&
    err.status < 600
      ? err.status
      : 500;

  // Never expose internal server errors to clients
  if (statusCode >= 500) {
    return res.status(500).json({
      success: false,
      message: "Internal server error. Please try again later.",
    });
  }

  return res.status(statusCode).json({
    success: false,
    message: "The request could not be completed.",
  });
});

module.exports = app;