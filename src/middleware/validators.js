const { body, param, validationResult } = require("express-validator");
const { Role } = require("@prisma/client");

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: "error",
      message: "Data yang dikirim tidak valid",
      data: errors.array(),
    });
  }
  next();
};

// aturan validasi untuk registrasi dan pembuatan user
const userValidationRules = () => [
  body("email").isEmail().withMessage("Format email tidak valid"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password harus memiliki minimal 6 karakter"),
  body("name").optional().isString().withMessage("Nama harus berupa teks"),
  body("role")
    .optional()
    .isIn(Object.values(Role))
    .withMessage(
      `Role harus salah satu dari: ${Object.values(Role).join(", ")}`
    ),
];

// aturan validasi untuk login
const loginValidationRules = () => [
  body("email").isEmail().withMessage("Format email tidak valid"),
  body("password").notEmpty().withMessage("Password tidak boleh kosong"),
];

// aturan validasi untuk ID di URL
const idParamValidationRules = () => [
  param("id").isInt().withMessage("ID harus berupa angka"),
];

module.exports = {
  userValidationRules,
  loginValidationRules,
  idParamValidationRules,
  handleValidationErrors,
};
