import jwt from "jsonwebtoken";
import prisma from "../db.js";

export const AuthMiddleware = async (req, res, next) => {
  // ambil JWT SECRET
  const JWTSECRET = process.env.JWTSECRET;

  try {
    // masukan header token
    const headers = req.headers.authorization;

    if (!headers) {
      return res.status(401).json({
        message: "Authorization Error, Token belum diinput",
      });
    }

    // ambil bearer token
    // index 0 => bearer
    // index 1 => token
    const token = headers.split("Bearer ")[1];

    // decode
    const decoded = jwt.verify(token, JWTSECRET);

    // ambil currentUser berdasarkan decode
    const currentUser = await prisma.user.findUnique({
      where: {
        id: decoded.id,
      },
    });

    // custom request
    req.user = {
      id: currentUser.id,
      fullname: currentUser.fullname,
      username: currentUser.username,
      email: currentUser.email,
      image: currentUser.image,
      bio: currentUser.bio,
    };

    // fungsi next
    next();
  } catch (error) {
    res.status(500).json({
      message: "Server Down",
    });
  }
};
