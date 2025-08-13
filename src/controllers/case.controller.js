// controllers/CaseController.js
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

class CaseController {
  // Get all cases
  static async getAllCases(req, res) {
    try {
      const cases = await prisma.case.findMany({
        include: {
          assignedTo: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
      res.status(200).json(cases);
    } catch (error) {
      res.status(500).json({ message: "Error retrieving cases", error: error.message });
    }
  }

  // Get single case by ID
  static async getCaseById(req, res) {
    try {
      const { id } = req.params;
      const caseData = await prisma.case.findUnique({
        where: { id: parseInt(id) },
        include: {
          assignedTo: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      if (!caseData) {
        return res.status(404).json({ message: "Case not found" });
      }

      res.status(200).json(caseData);
    } catch (error) {
      res.status(500).json({ message: "Error retrieving case", error: error.message });
    }
  }

  // Create new case
  static async createCase(req, res) {
    try {
      const {
        title,
        description,
        severity,
        priority,
        status, // Tambahkan status ke destructuring
        category,
        source,
        responsible,
        assignedToId,
      } = req.body;

      const newCase = await prisma.case.create({
        data: {
          title,
          description,
          severity,
          priority,
          status, // Gunakan status dari request
          category,
          source,
          responsible,
          assignedToId: assignedToId ? parseInt(assignedToId) : null,
          slaStatus: "WITHIN_SLA",
        },
        include: {
          assignedTo: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      res.status(201).json(newCase);
    } catch (error) {
      res.status(500).json({ message: "Error creating case", error: error.message });
    }
  }

  // Update case
  static async updateCase(req, res) {
    try {
      const { id } = req.params;
      const {
        title,
        description,
        severity,
        priority,
        status,
        slaStatus,
        category,
        source,
        responsible,
        assignedToId,
      } = req.body;

      const updatedCase = await prisma.case.update({
        where: { id: parseInt(id) },
        data: {
          title,
          description,
          severity,
          priority,
          status,
          slaStatus,
          category,
          source,
          responsible,
          assignedToId: assignedToId ? parseInt(assignedToId) : null,
          updatedAt: new Date(),
        },
        include: {
          assignedTo: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      res.status(200).json(updatedCase);
    } catch (error) {
      res.status(500).json({ message: "Error updating case", error: error.message });
    }
  }

  // Delete case
  static async deleteCase(req, res) {
    try {
      const { id } = req.params;
      await prisma.case.delete({
        where: { id: parseInt(id) },
      });
      res.status(204).json({ message: "Case deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Error deleting case", error: error.message });
    }
  }
}

module.exports = CaseController;