
const mongoose = require("mongoose");
const Task = require("../models/Task");

const validId = (id) => mongoose.isValidObjectId(id);

// ADD TASK
exports.addTask = async (req, res, next) => {
  try {
    const {
      title,
      description,
      isCompleted,
      dueDate
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a task title."
      });
    }

    if (title.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Title cannot exceed 100 characters."
      });
    }

    if (
      description !== undefined &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Description must be text."
      });
    }

    if (
      isCompleted !== undefined &&
      typeof isCompleted !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid completion status."
      });
    }

    if (
      dueDate !== undefined &&
      dueDate !== null &&
      Number.isNaN(Date.parse(dueDate))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid due date."
      });
    }

    const newTask = await Task.create({
      title: title.trim(),
      description: description || "",
      isCompleted: isCompleted ?? false,
      dueDate: dueDate || null,
      user: req.user.userId
    });

    return res.status(201).json({
      success: true,
      message: "Task added successfully.",
      data: newTask
    });

  } catch (error) {
    next(error);
  }
};


// GET ALL TASKS
exports.listTasks = async (req, res, next) => {
  try {
    const filter = {
      user: req.user.userId
    };

    if (req.query.completed !== undefined) {
      if (!["true", "false"].includes(req.query.completed)) {
        return res.status(400).json({
          success: false,
          message: "Completed filter must be true or false."
        });
      }

      filter.isCompleted =
        req.query.completed === "true";
    }

    const tasks = await Task.find(filter)
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      total: tasks.length,
      data: tasks
    });

  } catch (error) {
    next(error);
  }
};


// GET SINGLE TASK
exports.findTask = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID."
      });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.userId
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found."
      });
    }

    return res.status(200).json({
      success: true,
      data: task
    });

  } catch (error) {
    next(error);
  }
};


// UPDATE TASK
exports.editTask = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID."
      });
    }

    const allowedFields = [
      "title",
      "description",
      "isCompleted",
      "dueDate"
    ];

    const fields = Object.keys(req.body);

    if (
      fields.length === 0 ||
      fields.some(field => !allowedFields.includes(field))
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide valid task information."
      });
    }

    const {
      title,
      description,
      isCompleted,
      dueDate
    } = req.body;

    if (
      title !== undefined &&
      (typeof title !== "string" ||
       !title.trim() ||
       title.trim().length > 100)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid title (maximum 100 characters)."
      });
    }

    if (
      description !== undefined &&
      (typeof description !== "string" ||
       description.length > 1000)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid description."
      });
    }

    if (
      isCompleted !== undefined &&
      typeof isCompleted !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Completion status must be true or false."
      });
    }

    if (
      dueDate !== undefined &&
      dueDate !== null &&
      (typeof dueDate !== "string" ||
       Number.isNaN(Date.parse(dueDate)))
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid due date."
      });
    }

    const updates = { ...req.body };

    if (updates.title !== undefined) {
      updates.title = updates.title.trim();
    }

    const updatedTask = await Task.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.userId
      },
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task updated successfully.",
      data: updatedTask
    });

  } catch (error) {
    next(error);
  }
};


// DELETE TASK
exports.removeTask = async (req, res, next) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID."
      });
    }

    const deletedTask = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user.userId
    });

    if (!deletedTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully."
    });

  } catch (error) {
    next(error);
  }
};
