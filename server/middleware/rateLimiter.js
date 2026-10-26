const rateLimit = require("express-rate-limit");

// =========================
// General limiter — applied to all /api routes as a baseline
// against abusive traffic.
// =========================
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

// =========================
// Strict limiter — applied only to sensitive public endpoints:
// login, register, and public self-registration submission.
// Blocks brute-force login attempts and registration spam
// without affecting normal admin usage elsewhere in the app.
// =========================
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many attempts. Please wait a few minutes and try again.",
  },
});

module.exports = { generalLimiter, authLimiter };