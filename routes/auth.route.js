// modules
import express from "express";

// routes
import {
  GetUser,
  LoginUser,
  RegisterUser,
} from "../controllers/auth.controller.js";
import { AuthMiddleware } from "../middleware/auth.middleware.js";

// function router
const AuthRouter = express.Router();

AuthRouter.post("/register", RegisterUser);
AuthRouter.post("/login", LoginUser);
AuthRouter.get("/account", AuthMiddleware, GetUser);

export default AuthRouter;
