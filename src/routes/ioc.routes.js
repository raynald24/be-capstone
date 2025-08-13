// routes/ioc.routes.js
const express = require("express");
const router = express.Router();
const { authenticateToken } = require("../middleware/auth.middleware");
const iocController = require("../controllers/ioc.controller");
const threadCaseController = require("../controllers/threadCase.controller");

// Create a new IOC
router.post("/", authenticateToken, iocController.createIOC);

// Get all IOCs (Admin only)
router.get("/", authenticateToken, iocController.getAllIOCs);

// Get a single IOC by ID
router.get("/:id", authenticateToken, iocController.getIOCById);

// Scan and update an IOC by indicator
router.put("/scan/:id", authenticateToken, threadCaseController.scanAndUpdateIOC);

router.put("/scan/:indicator/indicator", authenticateToken, threadCaseController.scanAndUpdateIOCIndicator);

// Update an IOC by ID
router.put("/:id", authenticateToken, iocController.updateIOC);

// Delete an IOC by ID
router.delete("/:id", authenticateToken, iocController.deleteIOC);

module.exports = router;
