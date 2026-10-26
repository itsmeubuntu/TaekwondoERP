const Notification = require("../models/notification");
const User = require("../models/user");

// =========================
// Admin/Instructor: push a notification to All users, a whole
// Role, or one specific student (by their linked User account).
// Students/parents: forced to Admin-only, see below.
// =========================
exports.createNotification = async (req, res) => {
  try {
    let { title, message, type, recipientType, recipientRole, studentUserId } =
      req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        message: "title and message are required",
      });
    }

    // Students/parents cannot broadcast or pick a recipient — every
    // message from them is forced to go to Admins only, regardless of
    // what the client sends. This is enforced here, not just hidden in
    // the UI, so it can't be bypassed by calling the API directly.
    if (req.user.role === "student" || req.user.role === "parent") {
      recipientType = "Role";
      recipientRole = "admin";
      studentUserId = null;
      type = "General";
    } else {
      if (!recipientType) {
        return res.status(400).json({
          success: false,
          message: "recipientType is required",
        });
      }

      if (recipientType === "Role" && !recipientRole) {
        return res.status(400).json({
          success: false,
          message: "recipientRole is required when recipientType is 'Role'",
        });
      }

      if (recipientType === "Student" && !studentUserId) {
        return res.status(400).json({
          success: false,
          message: "studentUserId is required when recipientType is 'Student'",
        });
      }
    }

    const notification = await Notification.create({
      title,
      message,
      type: type || "General",
      recipientType,
      recipientRole: recipientType === "Role" ? recipientRole : null,
      recipientUser: recipientType === "Student" ? studentUserId : null,
      createdBy: req.user.id,
    });

    res.status(201).json({
      success: true,
      notification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Any logged-in user: get notifications addressed to them
// (All, their Role, or specifically to them), newest first,
// with isRead computed per-user from the readBy array.
// =========================
exports.getMyNotifications = async (req, res) => {
  try {
    const { id, role } = req.user;

    const notifications = await Notification.find({
      $or: [
        { recipientType: "All" },
        { recipientType: "Role", recipientRole: role },
        { recipientType: "Student", recipientUser: id },
      ],
    })
      .populate("createdBy", "fullName role")
      .sort({ createdAt: -1 })
      .limit(50);

    const withReadState = notifications.map((n) => ({
      _id: n._id,
      title: n.title,
      message: n.message,
      type: n.type,
      recipientType: n.recipientType,
      createdBy: n.createdBy,
      createdAt: n.createdAt,
      isRead: n.readBy.some((u) => u.toString() === id),
    }));

    const unreadCount = withReadState.filter((n) => !n.isRead).length;

    res.status(200).json({
      success: true,
      notifications: withReadState,
      unreadCount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Mark one notification as read for the logged-in user
// =========================
exports.markAsRead = async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, {
      $addToSet: { readBy: req.user.id },
    });

    res.status(200).json({
      success: true,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Mark every notification visible to this user as read
// =========================
exports.markAllAsRead = async (req, res) => {
  try {
    const { id, role } = req.user;

    await Notification.updateMany(
      {
        $or: [
          { recipientType: "All" },
          { recipientType: "Role", recipientRole: role },
          { recipientType: "Student", recipientUser: id },
        ],
      },
      { $addToSet: { readBy: id } }
    );

    res.status(200).json({
      success: true,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Admin/Instructor: history of notifications they've sent
// =========================
exports.getSentNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find()
      .populate("createdBy", "fullName role")
      .populate("recipientUser", "fullName email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      notifications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Helper for the "push to one student" picker on the frontend —
// list all student/parent login accounts with their linked
// student's name, so admin can search by student rather than
// by raw email.
// =========================
exports.getStudentAccounts = async (req, res) => {
  try {
    const accounts = await User.find({ role: "student" })
      .select("fullName email linkedStudent")
      .populate("linkedStudent", "fullName admissionNo");

    res.status(200).json({
      success: true,
      accounts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// =========================
// Admin/Instructor: delete a sent notification
// =========================
exports.deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    await Notification.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Notification deleted",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};