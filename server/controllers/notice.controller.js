const Notice = require("../models/notice");
const jwt = require("jsonwebtoken");

// =========================
// Create a notice (admin/instructor only)
// =========================
exports.createNotice = async (req, res) => {
  try {
    const { title, content, audience } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "title and content are required",
      });
    }

    const notice = await Notice.create({
      title,
      content,
      audience: audience || "All",
      postedBy: req.user.id,
    });

    const populated = await notice.populate("postedBy", "fullName role");

    res.status(201).json({
      success: true,
      notice: populated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Get notices visible to the logged-in user.
// Admin/instructor see everything; student/parent only see
// notices addressed to "All" or specifically to their role.
// =========================
exports.getNotices = async (req, res) => {
  try {
    // Prefer req.user populated by protect middleware. If it's missing for any
    // reason, attempt to verify a Bearer token in the Authorization header as a
    // fallback so authenticated students still receive role-targeted notices.
    let role = req.user?.role;
    let userId = req.user?.id;

    if (!role) {
      const authHeader = req.headers?.authorization || req.get("authorization");
      if (authHeader && authHeader.startsWith("Bearer ")) {
        const token = authHeader.split(" ")[1];
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          role = decoded.role;
          userId = decoded.id;
        } catch (e) {
          // invalid token — fall through and treat as guest
          console.warn("NoticeBoard: invalid token in Authorization header");
        }
      }
    }

    let filter = {};

    // Use case-insensitive matching for audience because some notices may have been
    // stored with different casing (e.g. "student" vs "Student"). This keeps
    // behavior unchanged for correctly-cased documents while fixing missed matches.
    if (!role) {
      // Unauthenticated users (guests) see only notices addressed to "All"
      filter = { audience: { $in: [/^All$/i] } };
    } else if (role === "student" || role === "parent") {
      const audienceKey = role === "student" ? "Student" : "Parent";
      filter = { audience: { $in: [/^All$/i, new RegExp(`^${audienceKey}$`, "i")] } };
    } else if (role === "instructor") {
      filter = { audience: { $in: [/^All$/i, /^Instructor$/i] } };
    }
    // admin / super_admin see everything (no filter)

    const notices = await Notice.find(filter)
      .populate("postedBy", "fullName role")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      notices,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Delete a notice (admin/instructor only)
// =========================
exports.deleteNotice = async (req, res) => {
  try {
    await Notice.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Notice deleted",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};