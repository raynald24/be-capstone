const express = require("express");
const router = express.Router();
const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require("../controllers/user.controller");
const { authenticateToken, isAdmin } = require("../middleware/auth.middleware");
const {
  userValidationRules,
  idParamValidationRules,
  handleValidationErrors,
} = require("../middleware/validators");

router.use(authenticateToken);

router.post(
  "/users",
  userValidationRules(),
  handleValidationErrors,
  createUser
);

router.get("/users", getAllUsers);

router.get(
  "/users/:id",
  idParamValidationRules(),
  handleValidationErrors,
  getUserById
);

router.put(
  "/users/:id",
  idParamValidationRules(),
  handleValidationErrors,
  updateUser
);

router.delete(
  "/users/:id",
  idParamValidationRules(),
  handleValidationErrors,
  deleteUser
);

module.exports = router;
