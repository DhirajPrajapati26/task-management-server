import Task from "../models/Task.js";

const isAssignedUserOnly = async (req, res, next) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({ message: "Admins are not allowed" });
    }

    const task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ message: "Task not found" });


    if (task.assignedTo.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    next();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export default isAssignedUserOnly;