
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      maxlength: 100
    },

    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000
    },

    isCompleted: {
      type: Boolean,
      default: false
    },

    dueDate: {
      type: Date,
      default: null
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    }
  },
  {
    timestamps: true,
    versionKey: false
  }
);

module.exports = mongoose.model("Task", taskSchema);
