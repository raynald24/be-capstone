const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

// ADMIN: Membuat user baru
const createUser = async (req, res) => {
  try {
    const { email, password, name, role } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({
        status: "error",
        message: "Email, password, dan role harus diisi",
        data: null,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name, role },
    });

    const { password: _, ...userWithoutPassword } = user;
    res.status(201).json({
      status: "success",
      message: "User berhasil ditambahkan oleh admin",
      data: userWithoutPassword,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        status: "error",
        message: "Email sudah terdaftar",
        data: null,
      });
    }
    console.error("Create User error:", error);
    res.status(500).json({
      status: "error",
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

// ADMIN: Mendapatkan semua data user
const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });
    res.status(200).json({
      status: "success",
      message: "Data semua user berhasil diambil",
      data: users,
    });
  } catch (error) {
    console.error("Get All Users error:", error);
    res.status(500).json({
      status: "error",
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

// ADMIN: Mendapatkan detail satu user
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: { id: true, email: true, name: true, role: true },
    });

    if (!user) {
      return res.status(404).json({
        status: "error",
        message: "User tidak ditemukan",
        data: null,
      });
    }

    res.status(200).json({
      status: "success",
      message: "Data user berhasil diambil",
      data: user,
    });
  } catch (error) {
    console.error("Get User By Id error:", error);
    res.status(500).json({
      status: "error",
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

// ADMIN: Memperbarui data user
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, name, role } = req.body;

    if (!email && !name && !role) {
      return res.status(400).json({
        status: "error",
        message: "Tidak ada data yang dikirim untuk diperbarui",
        data: null,
      });
    }

    const updatedUser = await prisma.user.update({
      where: { id: parseInt(id) },
      data: { email, name, role },
    });

    const { password: _, ...userWithoutPassword } = updatedUser;
    res.status(200).json({
      status: "success",
      message: "User berhasil diperbarui",
      data: userWithoutPassword,
    });
  } catch (error) {
    // ERROR HANDLING: Cek jika user yang mau diupdate tidak ada (kode P2025)
    if (error.code === "P2025") {
      return res.status(404).json({
        status: "error",
        message: "User yang akan diperbarui tidak ditemukan",
        data: null,
      });
    }
    console.error("Update User error:", error);
    res.status(500).json({
      status: "error",
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

// ADMIN: Menghapus user
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.user.delete({
      where: { id: parseInt(id) },
    });
    res.status(200).json({
      status: "success",
      message: "User berhasil dihapus",
      data: null,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({
        status: "error",
        message: "User yang akan dihapus tidak ditemukan",
        data: null,
      });
    }
    console.error("Delete User error:", error);
    res.status(500).json({
      status: "error",
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
