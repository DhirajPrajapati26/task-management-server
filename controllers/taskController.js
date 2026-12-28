import Task from "../models/Task.js";
import { getIO } from "../config/socket.js";

export const create = async (req, res) => {
  try {
    const { title, description, priority, dueDate, assignedTo } = req.body;

    let finalAssignedTo = req.user.id;

    if (req.user.role === "admin" && assignedTo) {
      finalAssignedTo = assignedTo;
    }

    const task = await Task.create({
      title,
      description: description || "",
      priority: priority || "Medium",
      dueDate,
      assignedTo: finalAssignedTo,
      userId: req.user.id,
    });

    await task.populate("assignedTo", "name email role");

    // Emit live event to the assigned user and all admins
    const io = getIO();
    const assignedUserId = task.assignedTo._id
      ? task.assignedTo._id.toString()
      : task.assignedTo.toString();

    io.to(assignedUserId).emit("taskCreated", task);
    io.to("admins").emit("taskCreated", task);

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
      tasks = await Task.find()
        .populate("assignedTo", "name email role")
        .sort({ createdAt: -1 });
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

    if (!["Pending", "In Progress", "Completed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    ).populate("assignedTo", "name email role");

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const io = getIO();

    console.log(
      "Clients in admins room:",
      io.sockets.adapter.rooms.get("admins")?.size || 0,
    );
    io.to("admins").emit("taskStatusUpdated", task);

    res.json({ message: "Status updated successfully", task });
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
