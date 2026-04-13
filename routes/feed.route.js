import express from "express";
import { AuthMiddleware } from "../middleware/auth.middleware.js";
import upload from "../middleware/upload.middleware.js";
import {
  CreateFeed,
  DeleteFeed,
  DetailFeed,
  ReadAllFeeds,
} from "../controllers/feed.controller.js";

// router
const FeedRouter = express.Router();

FeedRouter.post("/", AuthMiddleware, upload.single("image"), CreateFeed);
FeedRouter.get("/", AuthMiddleware, ReadAllFeeds);
FeedRouter.get("/:id", AuthMiddleware, DetailFeed);
FeedRouter.delete("/:id", AuthMiddleware, DeleteFeed);

export default FeedRouter;
