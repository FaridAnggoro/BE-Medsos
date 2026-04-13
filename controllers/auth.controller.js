import * as z from "zod";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../db.js";

export const RegisterUser = async (req, res) => {
  // request body
  // const { fullname, username, email, password, avatar, bio } = req.body;

  // res.json({
  //   message: "endpoint register",
  //   data: { fullname, username, email, password, avatar, bio },
  // });

  try {
    // validasi
    const userSchema = z.object({
      fullname: z.string().min(6, "Fullname minimal 6 karakter"),
      username: z.string().min(6, "Username minimal 6 karakter"),
      email: z.string().email("Inputan harus berformat email example@mail.com"),
      password: z.string().min(8, "Password minimal 8 karakter"),
    });
    const validated = userSchema.parse(req.body);

    // cek apakah email & username sudah terdaftar
    const emailExisting = await prisma.user.findUnique({
      where: {
        email: validated.email,
      },
    });
    if (emailExisting) {
      return res.status(400).json({
        message: "Email sudah terdaftar, silahkan gunakan email lain!",
      });
    }

    const usernameExisting = await prisma.user.findUnique({
      where: {
        username: validated.username,
      },
    });
    if (usernameExisting) {
      return res.status(400).json({
        message: "Username sudah terdaftar, silahkan gunakan username lain!",
      });
    }

    // Enkripsi Password
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(validated.password, salt);

    // insert data ke database
    const newUser = await prisma.user.create({
      data: {
        fullname: validated.fullname,
        username: validated.username,
        email: validated.email,
        password: hashedPassword,
      },
    });

    const jwtSecret = process.env.JWTSECRET;

    const token = jwt.sign(
      {
        id: newUser.id,
      },
      jwtSecret,
      { expiresIn: "6d" },
    );

    return res.status(201).json({
      message: "Berhasil daftar akun baru",
      data: {
        id: newUser.id,
        fullname: newUser.fullname,
        username: newUser.username,
        email: newUser.email,
        image: newUser.image,
        bio: newUser.bio,
      },
      token: token,
    });
  } catch (err) {
    if (err instanceof Error && "issues" in err) {
      // error zod
      const errors = err.issues.map((i) => i.message);
      return res.status(400).json({
        message: errors,
      });
    }
    // error express
    console.log("====================================");
    console.log(err);
    console.log("====================================");
    res.status(500).json({
      message: "Server Down!!!",
    });
  }
};

export const LoginUser = async (req, res) => {
  try {
    // validasi email & password
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email & Password wajib diisi",
      });
    }

    // cek apakah email sudah terdaftar
    const emailExisting = await prisma.user.findUnique({
      where: {
        email: email,
      },
    });
    if (!emailExisting) {
      return res.status(400).json({
        message: "Email belum terdaftar, silahkan register!",
      });
    }

    // bandingkan password req body dengan database
    const comparePassword = bcrypt.compareSync(
      password,
      emailExisting.password,
    );

    if (!comparePassword) {
      return res.status(400).json({
        message: "Invalid user",
      });
    }

    // jwt & simpan id user ke jwt
    const jwtSecret = process.env.JWTSECRET;

    const token = jwt.sign(
      {
        id: emailExisting.id,
      },
      jwtSecret,
      { expiresIn: "6d" },
    );

    // respon sukses
    return res.status(201).json({
      message: "Berhasil Login",
      data: {
        id: emailExisting.id,
        fullname: emailExisting.fullname,
        username: emailExisting.username,
        email: emailExisting.email,
        image: emailExisting.image,
        bio: emailExisting.bio,
      },
      token: token,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server Down",
    });
  }
};

export const GetUser = async (req, res) => {
  res.status(200).json({
    message: "Berhasil mengakses akun",
    data: req.user,
  });
};
