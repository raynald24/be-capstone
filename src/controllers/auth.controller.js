const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const { Resend } = require("resend");

const prisma = new PrismaClient();
const resend = new Resend(process.env.RESEND_API_KEY);
const resendUser = new Resend(process.env.RESEND_API_KEY_USER);

const register = async (req, res) => {
  try {
    const { email, password, name, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: "error",
        message: "Email dan password harus diisi",
        data: null,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, name, role },
    });

    res.status(201).json({
      status: "success",
      message: "User berhasil diregistrasi",
      data: { userId: user.id },
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        status: "error",
        message: "Email sudah terdaftar, silakan gunakan email lain",
        data: null,
      });
    }

    console.error("Register error:", error);
    res.status(500).json({
      status: "error",
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: "error",
        message: "Email dan password harus diisi",
        data: null,
      });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({
        status: "error",
        message: "Email atau password salah",
        data: null,
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        status: "error",
        message: "Email atau password salah",
        data: null,
      });
    }

    const loginToken = uuidv4();
    const loginTokenExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.user.update({
      where: { id: user.id },
      data: { loginToken, loginTokenExpiresAt },
    });

    const verificationLink = `${process.env.API_BASE_URL}/auth/verify-login?token=${loginToken}`;
    const role = user.role;

    console.log("user email", user.email);
    console.log("user email", resend);

    if (role === "ADMIN") {
      await (async function () {
        try {
          const data = await resend.emails.send({
            from: "Soc <onboarding@resend.dev>",
            to: user.email,
            subject: "Lanjutkan Proses Login Anda",
            html: `<p>Halo ${user.name || ""},</p><p>Klik link di bawah ini untuk menyelesaikan proses login. Link ini hanya berlaku selama 10 menit.</p><a href="${verificationLink}">Login ke Akun Saya</a>`,
          });

          console.log(data);
        } catch (error) {
          console.error(error);
        }
      })();
    } else {
      await (async function () {
        try {
          const data = await resendUser.emails.send({
            from: "Soc <onboarding@resend.dev>",
            to: user.email,
            subject: "Lanjutkan Proses Login Anda",
            html: `<p>Halo ${user.name || ""},</p><p>Klik link di bawah ini untuk menyelesaikan proses login. Link ini hanya berlaku selama 10 menit.</p><a href="${verificationLink}">Login ke Akun Saya</a>`,
          });

          console.log(data);
        } catch (error) {
          console.error(error);
        }
      })();
    }

    res.status(200).json({
      status: "success",
      message: "Link verifikasi telah dikirim ke email Anda",
      data: null,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({
      status: "error",
      message: "Terjadi kesalahan pada server",
      data: null,
    });
  }
};

const verifyLogin = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res
        .status(400)
        .send("<h3>Error</h3><p>Token verifikasi tidak ditemukan.</p>");
    }

    const user = await prisma.user.findUnique({ where: { loginToken: token } });
    if (
      !user ||
      !user.loginTokenExpiresAt ||
      new Date() > user.loginTokenExpiresAt
    ) {
      await prisma.user.updateMany({
        where: { loginToken: token },
        data: { loginToken: null, loginTokenExpiresAt: null },
      });
      return res
        .status(400)
        .send(
          "<h3>Error</h3><p>Link login tidak valid atau telah kedaluwarsa. Silakan coba login kembali.</p>"
        );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { loginToken: null, loginTokenExpiresAt: null },
    });

    const jwtPayload = { id: user.id, email: user.email, role: user.role };
    const jwtToken = jwt.sign(jwtPayload, process.env.JWT_SECRET, {  //make new jwt(json web token)
      expiresIn: "1d",
    }); 

    res.status(200).json({
      status: "success",
      message: "Login berhasil!",
      data: {
        token: jwtToken,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      },
    });
  } catch (error) {
    console.error("Verify Login error:", error);
    res
      .status(500)
      .send(
        "<h3>Error</h3><p>Terjadi kesalahan pada server saat verifikasi.</p>"
      );
  }
};

module.exports = { register, login, verifyLogin };
