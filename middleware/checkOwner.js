import Task from "../models/Task.js";
const checkOwner = async (req, res, next) => {
  try {
    const taskId = req.params.id;
    const task = await Task.findById(taskId);

    if (!task) return res.status(404).json({ message: "Task not found" });

    if (
      task.assignedTo?.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Not authorized" });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export default checkOwner;
