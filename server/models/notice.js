const mongoose = require("mongoose");

const noticeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    content: {
      type: String,
      required: true,
    },

    // Who this notice is meant for. "All" shows to everyone
    // logged in, including student/parent portal users.
    audience: {
      type: String,
      enum: ["All", "Student", "Parent", "Instructor"],
      default: "All",
    },

    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Notice", noticeSchema);