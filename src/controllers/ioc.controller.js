const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const createIOC = async (req, res) => {
  const { indicator, description, verdictMalicious, fortinet, kaspersky, eset } = req.body;
  const userId = req.user.id;

  try {
    const ioc = await prisma.iOC.create({
      data: {
        indicator,
        description,
        verdictMalicious,
        fortinet,
        kaspersky,
        eset,
        userId,
      },
    });
    console.log("IOC created successfully in database:", ioc); // Log sukses
    res.status(201).json({ message: "IOC created successfully", data: ioc });
  } catch (error) {
    console.error("Error creating IOC:", error); // Log error
    res.status(500).json({ error: "Failed to create IOC" });
  }
};

const getAllIOCs = async (req, res) => {
  try {
    const iocs = await prisma.iOC.findMany();
    res.status(200).json(iocs);
  } catch (error) {
    console.error("Error fetching IOCs:", error);
    res.status(500).json({ error: "Failed to fetch IOCs" });
  }
};

const getIOCById = async (req, res) => {
  const { id } = req.params;

  try {
    const ioc = await prisma.iOC.findUnique({
      where: { id: parseInt(id) },
    });
    if (!ioc) {
      return res.status(404).json({ error: "IOC not found" });
    }
    res.status(200).json(ioc);
  } catch (error) {
    console.error("Error fetching IOC:", error);
    res.status(500).json({ error: "Failed to fetch IOC" });
  }
};

const updateIOC = async (req, res) => {
  const { id } = req.params;
  const { indicator, description, verdictMalicious, fortinet, kaspersky, eset } = req.body;
  const userId = req.user.id;

  try {
    const ioc = await prisma.iOC.findUnique({
      where: { id: parseInt(id) },
    });
    if (!ioc) {
      return res.status(404).json({ error: "IOC not found" });
    }

    // Optional: Restrict updates to the user who created the IOC
    if (ioc.userId !== userId && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Unauthorized to update this IOC" });
    }

    const updatedIOC = await prisma.iOC.update({
      where: { id: parseInt(id) },
      data: {
        indicator,
        description,
        verdictMalicious,
        fortinet,
        kaspersky,
        eset,
      },
    });
    res.status(200).json({ message: "IOC updated successfully", data: updatedIOC });
  } catch (error) {
    console.error("Error updating IOC:", error);
    res.status(500).json({ error: "Failed to update IOC" });
  }
};

const deleteIOC = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const ioc = await prisma.iOC.findUnique({
      where: { id: parseInt(id) },
    });
    if (!ioc) {
      return res.status(404).json({ error: "IOC not found" });
    }

    // Optional: Restrict deletion to the user who created the IOC
    if (ioc.userId !== userId && req.user.role !== "ADMIN") {
      return res.status(403).json({ error: "Unauthorized to delete this IOC" });
    }

    await prisma.iOC.delete({
      where: { id: parseInt(id) },
    });
    res.status(200).json({ message: "IOC deleted successfully" });
  } catch (error) {
    console.error("Error deleting IOC:", error);
    res.status(500).json({ error: "Failed to delete IOC" });
  }
};

module.exports = {
  createIOC,
  getAllIOCs,
  getIOCById,
  updateIOC,
  deleteIOC,
};