import Task from "../models/Task.js";
const isAssignedUserOnly = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return res.status(404).json({ message: "Task not found" });

    // Allow only assigned user
    if (task.assignedTo.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized" });
    }

    if (req.user.role === "admin") {
      returnres.status(403).json({ message: "Admins are not allowed" });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export default isAssignedUserOnly;
