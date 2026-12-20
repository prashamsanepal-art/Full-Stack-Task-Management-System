const express = require("express");
const taskActions = require("../controllers/taskController");

const router = express.Router();
const protect = require("../middleware/authMiddleware");
const {
  addTask,
  listTasks,
  findTask,
  editTask,
  removeTask
} = require("../controllers/taskController");

router.use(protect);

router.post("/", taskActions.addTask);

router.get("/", taskActions.listTasks);

router.get("/:id", taskActions.findTask);

router.put("/:id", taskActions.editTask);

router.patch("/:id", taskActions.editTask);

router.delete("/:id", taskActions.removeTask);

module.exports = router;