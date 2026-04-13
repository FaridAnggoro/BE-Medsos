import prisma from "../db.js";
import * as z from "zod";
import cloudinary from "../utils/cloudinary.js";

export const getUserByUsername = async (req, res) => {
  // cek user
  const { username } = req.params;

  try {
    // ambil data berdasrkan username
    const user = await prisma.user.findUnique({
      where: {
        username,
      },
      // sembunyikan data yang tidak tampil
      omit: {
        password: true,
        imageId: true,
      },
      // relasi feed dan bookmark
      include: {
        posts: {
          omit: {
            userId: true,
            imageId: true,
          },
        },
        bookmarks: {
          include: {
            post: {
              omit: {
                userId: true,
                imageId: true,
              },
            },
          },
        },
      },
    });

    // kondisi jika user tidak ditemukan
    if (!user) {
      return res.status(400).json({
        message: "Usename tidak ditemukan!!!",
      });
    }

    res.status(200).json({
      message: "Detail User",
      data: user,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server Down!!!",
    });
  }
};

export const getSearchUser = async (req, res) => {
  // ambil data berdasrkan query
  const { username } = req.query;

  // jika tidak ada username
  if (!username) {
    return res.status(400).json({
      message: "Parameter query user belum diisi",
    });
  }

  // ambil data user
  // findMany => mengambil data lebih dari 1
  const users = await prisma.user.findMany({
    where: {
      username: {
        contains: username,
        mode: "insensitive",
      },
    },
    select: {
      id: true,
      username: true,
      fullname: true,
      image: true,
    },
  });

  // jika data user kosong
  if (users.length === 0) {
    return res.status(400).json({
      message: "username tidak ditemukan",
    });
  }

  // respon
  res.status(200).json({
    message: "Searching User",
    data: users,
  });
};

export const updateUser = async (req, res) => {
  try {
    // validasi dengan zod
    const userSchema = z.object({
      fullname: z.string().min(6, "Fullname minimal 6 karakter"),
      username: z.string().min(6, "Username minimal 6 karakter"),
      bio: z.string().min(10, "Bio minimal 10 karakter"),
    });
    const validated = userSchema.parse(req.body);

    // validasi username
    const currentUser = await prisma.user.findUnique({
      where: {
        username: validated.username,
      },
    });

    if (currentUser) {
      return res.status(400).json({
        message: "Username sudah digunakan, silahkan gunakan username lain!",
      });
    }

    // update user berdasarkan req user id
    const updateUser = await prisma.user.update({
      where: {
        id: req.user.id,
      },
      data: {
        bio: validated.bio,
        username: validated.username,
        fullname: validated.fullname,
      },
      omit: {
        password: true,
      },
    });

    // respon sukses
    res.status(201).json({
      message: "Update user berhasil",
      data: updateUser,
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

export const updateAvatar = async (req, res) => {
  try {
    // validasi file
    if (!req.file) {
      return res.status(400).json({
        message: "Belum ada gambar yang diinput",
      });
    }

    // get current dari req user id
    const currentUser = await prisma.user.findUnique({
      where: {
        id: req.user.id,
      },
    });

    // validasi 2 kita buat fungsi untuk hapus gambar lama
    if (currentUser.imageId) {
      await cloudinary.uploader.destroy(currentUser.imageId);
    }

    // upload gambar dengan buffer multer
    const fileStr = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

    // upload gambar berdasarkan buffer
    const result = await cloudinary.uploader.upload(fileStr, {
      folder: "avatar",
      transformation: [
        {
          width: 300,
          height: 300,
        },
      ],
    });

    // update user image dan imageId di database tabel user
    const updateUser = await prisma.user.update({
      where: {
        id: req.user.id,
      },
      data: {
        image: result.secure_url, // url file gambar
        imageId: result.public_id, // hapus gambar lama
      },
      omit: {
        password: true,
      },
    });

    // respon sukses
    res.status(201).json({
      message: "Update user avatar berhasil",
      data: updateUser,
    });
  } catch (error) {
    console.log("====================================");
    console.log(error);
    console.log("====================================");
    res.status(500).json({
      message: "Server Down",
      error,
    });
  }
};
