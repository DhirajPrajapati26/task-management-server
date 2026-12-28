import express from "express";
import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";
import isAdminMiddleware from "../middleware/isAdminMiddleware.js";
import { getUsers, removeUser } from "../controllers/userController.js";

const router = express.Router();

router.get("/", authMiddleware, isAdminMiddleware, getUsers);
router.delete("/:id", authMiddleware, isAdminMiddleware, removeUser);

export default router;
