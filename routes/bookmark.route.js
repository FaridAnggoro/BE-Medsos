import express from "express";
import {
  BookmarkSavedFeed,
  CheckSavedFeed,
} from "../controllers/bookmark.controller.js";
import { AuthMiddleware } from "../middleware/auth.middleware.js";

const BookmarkRouter = express.Router();

BookmarkRouter.post("/:postId", AuthMiddleware, BookmarkSavedFeed);
BookmarkRouter.get("/:postId", AuthMiddleware, CheckSavedFeed);

export default BookmarkRouter;
