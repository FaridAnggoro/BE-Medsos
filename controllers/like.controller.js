import prisma from "../db.js";

export const LikeFeedUser = async (req, res) => {
  // ambil request user id
  const currentUserId = req.user.id;
  // ambil parameter
  const { postId } = req.params;

  try {
    // validasi
    // pemanggilan data post
    const postData = await prisma.post.findUnique({
      where: {
        id: Number(postId),
      },
    });

    // cek apakah postId request param ada di database atau tidak
    if (!postData) {
      return res.status(404).json({
        message: "Postingan tidak ditemukan",
      });
    }

    // cek jika user sudah menyukai postingan
    const CheckLike = await prisma.like.findUnique({
      where: {
        userId_postId: {
          userId: currentUserId,
          postId: Number(postId),
        },
      },
    });

    if (CheckLike) {
      // jika user sudah pernah melakukan like, ubah ke unlike
      await prisma.like.delete({
        where: {
          userId_postId: {
            userId: currentUserId,
            postId: Number(postId),
          },
        },
      });
      // update database post
      await prisma.post.update({
        where: {
          id: Number(postId),
        },
        data: {
          likeCount: { decrement: 1 },
        },
      });

      // respon
      return res.status(200).json({
        message: "Postingan berhasil di Unlike",
      });
    }

    // insert data like ke tabel like
    const newLike = await prisma.like.create({
      data: {
        userId: currentUserId,
        postId: Number(postId),
      },
    });

    // update postingan like count
    await prisma.post.update({
      where: {
        id: Number(postId),
      },
      data: {
        likeCount: {
          increment: 1,
        },
      },
    });

    // respon sukses
    res.status(200).json({
      message: "Anda menyukai postingan",
      data: newLike,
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

export const CheckLikeUser = async (req, res) => {
  // ambil parameter id
  const { postId } = req.params;
  // ambil user yg login
  const currentUserId = req.user.id;

  try {
    // validasi
    // apakah postingan parameter ada di database atau tidak
    const postData = await prisma.post.findUnique({
      where: {
        id: Number(postId),
      },
    });

    if (!postData) {
      return res.status(404).json({
        message: "Postingan tidak ditemukan",
      });
    }

    // cek apakah user sudah melakukan like dipostingan
    const checkLike = await prisma.like.findUnique({
      where: {
        userId_postId: {
          userId: currentUserId,
          postId: Number(postId),
        },
      },
    });

    // respon
    if (checkLike) {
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
    res.status(500).json({
      message: "server down",
      error,
    });
  }
};
