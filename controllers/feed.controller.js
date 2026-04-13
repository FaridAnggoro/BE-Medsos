import prisma from "../db.js";
import cloudinary from "../utils/cloudinary.js";

export const CreateFeed = async (req, res) => {
  try {
    // request body
    const { caption } = req.body;
    // ambil user yang login & buat postingan
    const currentUserId = req.user.id;

    // validasi
    if (!caption) {
      return res.status(400).json({
        message: "Caption wajib diisi",
      });
    }
    if (!req.file) {
      return res.status(400).json({
        message: "File gambar belum diinput",
      });
    }

    // upload gambar dengan buffer multer
    const fileStr = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

    // upload gambar berdasarkan buffer
    const result = await cloudinary.uploader.upload(fileStr, {
      folder: "feeds",
      transformation: [
        {
          aspect_ratio: "4:5",
          crop: "fill",
          gravity: "auto",
        },
        {
          quality: "auto",
          fetch_format: "auto",
        },
      ],
    });

    // insert data postingan baru
    const newFeed = await prisma.post.create({
      data: {
        caption,
        image: result.secure_url,
        imageId: result.public_id,
        userId: currentUserId,
      },
    });

    // update data user
    await prisma.user.update({
      where: {
        id: Number(currentUserId),
      },
      data: {
        postCount: { increment: 1 },
      },
    });

    // respon sukses
    res.status(201).json({
      message: "Feed berhasil dibuat",
      data: newFeed,
    });
  } catch (error) {
    console.log("====================================");
    console.log(error);
    console.log("====================================");
    res.status(500).json({
      message: "Server down",
      error,
    });
  }
};

export const ReadAllFeeds = async (req, res) => {
  try {
    // ambil id user yang digunakan login
    const currentUserId = req.user.id;

    // buat fungsi akun yang difollow
    const followings = await prisma.follow.findMany({
      where: { followingId: currentUserId },
      select: { followerId: true },
    });

    // ambil id dari followerId
    const followingIdS = followings.map((f) => f.followerId);

    // query request => menentukan limit untuk postingan
    const page = Number(req.query.page) || 1; // jika page tidak diisi, mengarah ke page 1
    const limit = Number(req.query.limit) || 3; // batas limit pagenya
    const skip = (page - 1) * limit; // skip limit

    // total postingan
    const totalFeed = await prisma.post.count({
      where: {
        userId: {
          in: [...followingIdS, currentUserId],
        },
      },
    });

    // ambil semua data postingan kemudian tampilkan data terbaru terlebih dahulu
    const posts = await prisma.post.findMany({
      // tampilkan postingan akun yang di follow saja & postingan pribadi
      where: {
        userId: { in: [...followingIdS, currentUserId] },
      },

      // tambahkan relasi user yang melakukan postingan
      include: {
        user: {
          select: {
            id: true,
            fullname: true,
            username: true,
            image: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      // tampilkan skip & limit data
      skip: skip,
      take: limit,
    });

    // total page
    const totalPages = Math.ceil(totalFeed / limit);

    // respon sukses
    res.status(200).json({
      page,
      limit,
      totalPages,
      totalFeed,
      message: "Menampilkan semua postingan",
      data: posts,
    });
  } catch (error) {
    console.log("====================================");
    console.log(error);
    console.log("====================================");
    res.status(500).json({
      message: "Server down",
      error,
    });
  }
};

export const DetailFeed = async (req, res) => {
  // ambil request data dari parameter
  const { id } = req.params;
  try {
    // tampilkan detail dari postingan
    const post = await prisma.post.findUnique({
      where: {
        id: Number(id),
      },
      include: {
        // tampilkan user yg buat postingan
        user: {
          select: {
            id: true,
            fullname: true,
            username: true,
            image: true,
          },
        },
        // tampilkan komentar postingan
        comments: {
          select: {
            content: true,
            createdAt: true,
            // user yang buat komentar
            user: {
              select: {
                id: true,
                fullname: true,
                username: true,
                image: true,
                createdAt: true,
              },
              // tampilkan komentar dari yang terbaru sampai terlama
              orderBy: {
                createdAt: "desc",
              },
            },
          },
        },
      },
    });

    // kondisi
    if (!post) {
      return res.status(404).json({
        message: "Postingan tidak ditemukan",
      });
    }

    // respon sukses
    res.status(200).json({
      message: "Menampilkan detail postingan",
      post,
    });
  } catch (error) {
    console.log("====================================");
    console.log(error);
    console.log("====================================");
    res.status(500).json({
      message: "Server down",
      error,
    });
  }
};

export const DeleteFeed = async (req, res) => {
  // ambil id parameter
  const { id } = req.params;
  try {
    // cek apakah id ada di database
    const postData = await prisma.post.findUnique({
      where: {
        id: Number(id),
      },
    });
    // jika id tidak ada di database
    if (!postData) {
      return res.status(404).json({
        message: "Postingan tidak ditemukan",
      });
    }

    // cek apakah user yg sedang login adalah user yang buat postingan
    if (postData.userId != req.user.id) {
      return res.status(400).json({
        message: "Ooops!!! gagal terhapus karena anda bukan pemilik postingan",
      });
    }
    // hapus data postingan beserta gambar yang terdapat di cloudinary
    if (postData.imageId) {
      await cloudinary.uploader.destroy(postData.imageId);
    }
    await prisma.post.delete({
      where: {
        id: Number(id),
      },
    });
    // respon sukses
    res.status(200).json({
      message: "Postingan berhasil terhapus",
    });
  } catch (error) {
    console.log("====================================");
    console.log(error);
    console.log("====================================");
    res.status(500).json({
      message: "Server down",
      error,
    });
  }
};
