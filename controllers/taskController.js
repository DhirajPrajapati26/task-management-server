import Task from "../models/Task.js";

export const create = async (req, res) => {
  try {
    const { title, description, priority, dueDate, assignedTo } = req.body;

    let finalAssignedTo = req.user.id;

    if (req.user.role === "admin" && assignedTo) {
      finalAssignedTo = assignedTo;
    }
    const task = await Task.create({
      title,
      description,
      priority,
      dueDate,
      assignedTo: finalAssignedTo,
      userId: req.user.id,
    });
    // console.log(task);

    res.status(201).json(task);
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: "Failed to create task" });
  }
};

export const get = async (req, res) => {
  try {
    let tasks;
    if (req.user.role === "admin") {
      tasks = await Task.find().populate("assignedTo", "email role");
    } else {
      tasks = await Task.find({ assignedTo: req.user.id }).populate(
        "assignedTo",
        "email",
      );
    }
    res.status(200).json(tasks);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch tasks" });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const taskId = req.params.id;

    await Task.findByIdAndDelete(taskId);
    res.status(200).json({ message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete task" });
  }
};

export const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["pending", "in-progress", "completed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status " });
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    );
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json(task);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to update status" });
  }
};

export const updateTask = async (req, res) => {
  try {
    const { title, description, priority, dueDate, assignedTo } = req.body;

    const task = await Task.findByIdAndUpdate(req.params.id, req.body);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: "Failed to update task" });
  }
};
