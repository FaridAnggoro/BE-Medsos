// modules
import express from "express";
import AuthRouter from "./routes/auth.route.js";
import "dotenv/config";
import userRouter from "./routes/user.route.js";
import followRouter from "./routes/follow.route.js";
import FeedRouter from "./routes/feed.route.js";
import CommentRouter from "./routes/comment.route.js";
import LikeRouter from "./routes/like.route.js";
import BookmarkRouter from "./routes/bookmark.route.js";
import cors from "cors";

const app = express();
const port = 3000;

app.use(cors());

// for parsing application/json
app.use(express.json()); // membaca inputan berupa json di API Postman

// app.post("/api/auth/register", (req, res) => {
//   res.send("endpoint register");
// });

app.use("/api/auth", AuthRouter);
app.use("/api/user", userRouter);
app.use("/api/follow", followRouter);
app.use("/api/feed", FeedRouter);
app.use("/api/comment", CommentRouter);
app.use("/api/like", LikeRouter);
app.use("/api/bookmark", BookmarkRouter);

app.listen(port, () => {
  console.log(`Server berjalan di port ${port}`);
});
