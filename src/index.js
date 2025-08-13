require("dotenv").config();
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const userRoutes = require("./routes/user.routes");
const iocRoutes = require("./routes/ioc.routes");
const threadRoutes = require("./routes/threadCase.routes");
const caseRoutes = require("./routes/case.routes");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: "http://localhost:3000",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Authorization", "Content-Type"],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get("/", (req, res) => {
  res.send("API Server untuk 2FA dengan Express, Prisma, dan Resend");
});

app.use("/auth", authRoutes);
app.use("/api", userRoutes);
app.use("/api/ioc", iocRoutes);
app.use("/api/thread-cases", threadRoutes);
app.use("/api/cases", caseRoutes);

app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
});