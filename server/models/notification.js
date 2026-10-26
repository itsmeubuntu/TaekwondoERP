const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["General", "Fee", "Exam", "Attendance", "Birthday"],
      default: "General",
    },

    // Who this notification is for:
    // "All"     -> every logged-in user
    // "Role"     -> every user with recipientRole
    // "Student"  -> a single specific User (recipientUser)
    recipientType: {
      type: String,
      enum: ["All", "Role", "Student"],
      required: true,
    },

    recipientRole: {
      type: String,
      enum: ["admin", "instructor", "student", "parent", null],
      default: null,
    },

    recipientUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Users who have read this notification. A single document is
    // shared for broadcast notifications instead of duplicating a
    // copy per recipient — this array tracks read state per user.
    readBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Notification", notificationSchema);