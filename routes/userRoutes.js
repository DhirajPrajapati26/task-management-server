import express from "express";
import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";
import isAdminMiddleware from "../middleware/isAdminMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, isAdminMiddleware, async (req, res) => {
  const users = await User.find().select("_id email role");
  // console.log(users)
  res.json(users);
});

export default router;
