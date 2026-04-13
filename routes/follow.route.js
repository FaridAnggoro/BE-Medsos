import express from "express";
import {
  followAUserAccount,
  getLimitUser,
  isFollowUser,
  unfollowUserAccount,
} from "../controllers/follow.controller.js";
import { AuthMiddleware } from "../middleware/auth.middleware.js";

const followRouter = express.Router();

// router
followRouter.post("/", AuthMiddleware, followAUserAccount);
followRouter.delete("/:unfollowUserId", AuthMiddleware, unfollowUserAccount);
followRouter.get("/user", AuthMiddleware, getLimitUser);
followRouter.get("/:followUserId", AuthMiddleware, isFollowUser);

export default followRouter;
