const express = require("express");
const router = express.Router();
const {
  register,
  login,
  verifyLogin,
} = require("../controllers/auth.controller");
const {
  userValidationRules,
  loginValidationRules,
  handleValidationErrors,
} = require("../middleware/validators");

router.post(
  "/register",
  userValidationRules(),
  handleValidationErrors,
  register
);

router.post("/login", loginValidationRules(), handleValidationErrors, login);

router.get("/verify-login", verifyLogin);

module.exports = router;
