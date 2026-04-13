import prisma from "../db.js";

export const BookmarkSavedFeed = async (req, res) => {
  // ambil parameter route
  const { postId } = req.params;
  // ambil user yg login
  const currentUserId = req.user.id;

  try {
    // validasi
    // cek apakah data parameter ada di database atau tidak
    const postData = await prisma.post.findUnique({
      where: {
        id: Number(postId),
      },
    });

    // kondisi jika kosong
    if (!postData) {
      return res.status(404).json({
        message: "Potingan tidak ditemukan",
      });
    }

    // apakah user sudah save postingan/tidak
    const checkUserBookmark = await prisma.bookmark.findUnique({
      where: {
        userId_postId: {
          userId: req.user.id,
          postId: Number(postId),
        },
      },
    });

    // cek user bookmark
    if (checkUserBookmark) {
      // hapus bookmark
      await prisma.bookmark.delete({
        where: {
          userId_postId: {
            userId: req.user.id,
            postId: Number(postId),
          },
        },
      });

      return res.status(200).json({
        message: "Postingan tidak tersimpan lagi",
      });
    }
    // create bookmark
    const newBookmark = await prisma.bookmark.create({
      data: {
        userId: req.user.id,
        postId: Number(postId),
      },
    });

    return res.status(200).json({
      message: "Postingan berhasil tersimpan",
      data: newBookmark,
    });
  } catch (error) {
    console.log("====================================");
    console.log(error);
    console.log("====================================");
    res.status(500).json({
      message: "server down",
      error,
    });
  }
};

export const CheckSavedFeed = async (req, res) => {
  try {
    // ambil parameter
    const { postId } = req.params;
    // ambil user yg login
    const currentUserId = req.user.id;

    // cek apakah user sudah save postingan/tidak
    const checkSaved = await prisma.bookmark.findUnique({
      where: {
        userId_postId: {
          userId: currentUserId,
          postId: Number(postId),
        },
      },
    });

    if (checkSaved) {
      return res.status(200).json({
        data: true,
      });
    }

    return res.status(200).json({
      data: false,
    });
  } catch (error) {
    console.log("====================================");
    console.log(error);
    console.log("====================================");
    res.status(500).json({});
  }
};
