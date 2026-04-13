import express from "express";
import {
  getSearchUser,
  getUserByUsername,
  updateAvatar,
  updateUser,
} from "../controllers/user.controller.js";
import { AuthMiddleware } from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.middleware.js";

const userRouter = express.Router();

// router
userRouter.get("/search", getSearchUser);
userRouter.get("/:username", getUserByUsername);
userRouter.put("/update-user", AuthMiddleware, updateUser);
userRouter.put(
  "/update-avatar",
  AuthMiddleware,
  upload.single("image"),
  updateAvatar,
);

export default userRouter;
