import prisma from "../db.js";

export const CreateComment = async (req, res) => {
  try {
    // ambil request user yang sedang login
    const currentUserId = req.user.id;
    // ambil request postingan & komentar
    const { postId, content } = req.body;
    // kondisi jika postingan & komentar tidak diisi
    if (!postId || !content) {
      res.status(400).json({
        message: "Inputan postingan & komentar wajib diisi",
      });
    }
    // cek apakah data postId ada didalam database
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
    // insert data
    const newComment = await prisma.comment.create({
      data: {
        userId: Number(currentUserId),
        postId: Number(postId),
        content,
      },
    });
    // update tabel post count
    await prisma.post.update({
      where: {
        id: Number(postId),
      },
      data: {
        commentCount: { increment: 1 },
      },
    });
    res.status(201).json({
      message: "Komentar berhasil terkirim",
      data: newComment,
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

export const DeleteCommentById = async (req, res) => {
  // ambil parameter id
  const { id } = req.params;

  // id user yang digunakan login
  const currentUserId = req.user.id;

  // ambil data comment berdasarkan parameter id
  const comment = await prisma.comment.findUnique({
    where: {
      id: Number(id),
    },
  });
  // jika komentar tidak ada
  if (!comment) {
    return res.status(404).json({
      message: "Komentar tidak ditemukan",
    });
  }
  // cek kondisi hapus komentar, apakah user yang buat atau bukan
  if (comment.userId != currentUserId) {
    return res.status(400).json({
      message: "Opps, gagal hapus komentar, karena bukan anda yang berkomentar",
    });
  }
  //   hapus komentar
  await prisma.comment.delete({
    where: {
      id: Number(id),
    },
  });
  //   update postingan
  await prisma.post.update({
    where: {
      id: Number(comment.postId),
    },
    data: {
      commentCount: { decrement: 1 },
    },
  });
  //   respon sukses
  res.status(200).json({
    message: "Komentar berhasil terhapus",
  });
};
