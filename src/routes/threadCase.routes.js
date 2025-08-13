// routes/threadCase.routes.js
const express = require("express");
const router = express.Router();
const { authenticateToken } = require("../middleware/auth.middleware");
const threadCaseController = require("../controllers/threadCase.controller");

// Create a new Thread Case
router.post("/", authenticateToken, threadCaseController.createThreadCase);

// Get all Thread Cases
router.get("/", authenticateToken, threadCaseController.getAllThreadCases);

// Get a single Thread Case by ID
router.get("/:id", authenticateToken, threadCaseController.getThreadCaseById);

// Update a Thread Case by ID
router.put("/:id", authenticateToken, threadCaseController.updateThreadCase);

// Delete a Thread Case by ID
router.delete("/:id", authenticateToken, threadCaseController.deleteThreadCase);

module.exports = router;
