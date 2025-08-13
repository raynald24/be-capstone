const express = require("express");
const CaseController = require("../controllers/case.controller");
const { authenticateToken } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/", authenticateToken, CaseController.getAllCases);
router.get("/:id", authenticateToken, CaseController.getCaseById);
router.post("/", authenticateToken, CaseController.createCase);
router.put("/:id", authenticateToken, CaseController.updateCase);
router.delete("/:id", authenticateToken, CaseController.deleteCase);

module.exports = router;