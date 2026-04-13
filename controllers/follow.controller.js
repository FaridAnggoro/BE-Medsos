import prisma from "../db.js";

export const followAUserAccount = async (req, res) => {
  // inputan current user & inputan follow user
  const currentUserId = req.user.id; // akun pribadi
  const { followUserId } = req.body;

  // cek jika current user sama dengan followUserId
  // follow dirinya sendiri
  if (currentUserId === followUserId) {
    return res.status(400).json({
      message: "Tidak bisa follow akun sendiri",
    });
  }

  // cek apakah user terdaftar di database atau tidak yang kita follow?
  // ambil data user
  const otherUserId = await prisma.user.findUnique({
    where: {
      id: Number(followUserId),
    },
  });

  // jika user tidak ditemukan
  if (!otherUserId) {
    return res.status(400).json({
      message: "User id tidak ditemukan",
    });
  }

  // cek apakah akun kita pribadi sudah melakukan follow user tersebut?
  const isFollowUser = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: Number(followUserId),
        followingId: Number(currentUserId),
      },
    },
  });

  // jika sudah follow
  if (isFollowUser) {
    return res.status(400).json({
      message: "User sudah pernah di follow",
    });
  }

  //   masukan ke database di tabel follow
  try {
    const follow = await prisma.follow.create({
      data: {
        followerId: followUserId,
        followingId: currentUserId,
      },
    });
    // update user count
    await prisma.user.update({
      where: {
        id: currentUserId,
      },
      data: {
        followingCount: {
          increment: 1,
        },
      },
    });
    await prisma.user.update({
      where: {
        id: followUserId,
      },
      data: {
        followerCount: {
          increment: 1,
        },
      },
    });

    res.status(201).json({
      message: "Follow user berhasil",
      data: follow,
    });
  } catch (error) {
    console.log("====================================");
    console.log(error);
    console.log("====================================");
    res.status(500).json({
      message: "Server Down",
    });
  }
};

export const unfollowUserAccount = async (req, res) => {
  // ambil parameter
  const { unfollowUserId } = req.params;
  // ambil data user
  const currentUserId = req.user.id;

  // cek data user yang di unfollow
  const userUnfollow = await prisma.user.findUnique({
    where: {
      id: Number(unfollowUserId),
    },
  });

  // jika data user yang di unfollow tidak ditemukan
  if (!userUnfollow) {
    return res.status(400).json({
      message: "User tidak ditemukan",
    });
  }

  try {
    // delete follow user
    await prisma.follow.delete({
      where: {
        followerId_followingId: {
          followerId: Number(unfollowUserId),
          followingId: Number(currentUserId),
        },
      },
    });
    // update nilai user count user follower & following
    await prisma.user.update({
      where: {
        id: currentUserId,
      },
      data: {
        followingCount: {
          decrement: 1,
        },
      },
    });

    await prisma.user.update({
      where: {
        id: Number(unfollowUserId),
      },
      data: {
        followerCount: {
          decrement: 1,
        },
      },
    });

    res.status(200).json({
      message: "User berhasil di unfollow",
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

export const getLimitUser = async (req, res) => {
  try {
    // ambil data user yg digunakan login
    const currentUserId = req.user.id;

    // ambil data user yang kita follow
    const followedUser = await prisma.follow.findMany({
      where: {
        followingId: currentUserId,
      },
      select: { followerId: true },
    });

    // mapping data user yg di follow dengan akun yang saat ini kita login
    const followedIds = followedUser.map((f) => f.followerId);

    // tidak menampilkan data user yang sudah kita follow & user yang kita gunakan login
    const users = await prisma.user.findMany({
      where: {
        id: {
          notIn: [...followedIds, currentUserId],
        },
      },
      // field data yang tampil
      select: {
        id: true,
        image: true,
        fullname: true,
        username: true,
      },
      // data limit
      take: 5,
      // urutkan data user berdasarkan yang baru terdaftar
      orderBy: {
        createdAt: "desc",
      },
    });

    // respon sukses
    res.status(200).json({
      message: "Menampilkan rekomendasi user yang belum di follow",
      data: users,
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

export const isFollowUser = async (req, res) => {
  // ambil user yg login
  const currentUserId = req.user.id;
  // ambil parameter
  const { followUserId } = req.params;

  try {
    // cek user yg diunfollow ada di database
    const checkFollowUserId = await prisma.user.findUnique({
      where: {
        id: Number(followUserId),
      },
    });

    // kondisi
    if (!checkFollowUserId) {
      return res.status(404).json({
        message: "User tidak ditemukan",
      });
    }

    // apakah user sudah follow/tidak
    const isFollowUserData = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: Number(followUserId),
          followingId: currentUserId,
        },
      },
    });

    if (isFollowUserData) {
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
