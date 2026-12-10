import {
  create,
  deleteTask,
  get,
  updateStatus,
  updateTask,
} from "../controllers/taskController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import isAdminMiddleware from "../middleware/isAdminMiddleware.js";
import isAssignedUserOnly from "../middleware/isAssignedUserOnly.js";
import checkOwner from "../middleware/checkOwner.js";
import express from "express";

const router = express.Router();

// user
router.post("/", authMiddleware, isAdminMiddleware, create);

// User or Admin
router.get("/", authMiddleware, get);

router.delete(
  "/:id",
  authMiddleware,
  isAdminMiddleware,
  checkOwner,
  deleteTask,
);

router.patch("/:id/status", authMiddleware, isAssignedUserOnly, updateStatus);

router.put("/:id", authMiddleware, isAdminMiddleware, updateTask);

export default router;
