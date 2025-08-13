// controllers/threadCase.controller.js
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

/**
 * A helper function to find existing IOCs or create new ones for a given list of indicators.
 * This handles the case where indicators are not unique.
 * @param {string[]} indicators - An array of IOC indicator strings.
 * @param {number} userId - The ID of the user performing the action.
 * @returns {Promise<number[]>} - A promise that resolves to an array of IOC IDs.
 */
const findOrCreateIOCs = async (indicators, userId) => {
  const iocIds = [];

  for (const indicator of indicators) {
    // Find the first existing IOC with this indicator.
    let ioc = await prisma.iOC.findFirst({
      where: { indicator },
    });

    // If it doesn't exist, create it.
    if (!ioc) {
      ioc = await prisma.iOC.create({
        data: { indicator, userId },
      });
    }
    // Add the unique ID to our list.
    iocIds.push(ioc.id);
  }

  return iocIds;
};

/**
 * Creates a new Thread Case and associated IOCs.
 */
const createThreadCase = async (req, res) => {
  const {
    title,
    malware,
    date,
    description,
    impacted_os,
    impacted_services,
    mitre_techniques,
    ioc_indicators, // Expecting an array of indicator strings
    mitigation,
    reference_url,
  } = req.body;

  try {
    // Use a transaction to ensure all operations succeed or none do.
    const threadCase = await prisma.$transaction(async (tx) => {
      // Get the IDs of the IOCs, creating them if they don't exist.
      const iocIdsToConnect = await findOrCreateIOCs(
        ioc_indicators,
        req.user.id
      );
      //Create the ThreadCase and connect it to the IOCs by their unique IDs.
      const newThreadCase = await tx.threadCase.create({
        data: {
          title,
          malware,
          date: new Date(date),
          description,
          impacted_os,
          impacted_services,
          mitre_techniques,
          mitigation,
          reference_url,
          iocs: {
            connect: iocIdsToConnect.map((id) => ({ id })),
          },
        },
        include: {
          iocs: true, // Include the related IOCs in the response
        },
      });
      return newThreadCase;
    });

    res
      .status(201)
      .json({ message: "Thread Case created successfully", data: threadCase });
  } catch (error) {
    console.error("Error creating Thread Case:", error);
    res.status(500).json({ error: "Failed to create Thread Case" });
  }
};

/**
 * Gets all Thread Cases.
 */
const getAllThreadCases = async (req, res) => {
  try {
    const threadCases = await prisma.threadCase.findMany({
      include: {
        iocs: true,
      },
    });
    res.status(200).json(threadCases);
  } catch (error) {
    console.error("Error fetching Thread Cases:", error);
    res.status(500).json({ error: "Failed to fetch Thread Cases" });
  }
};

/**
 * Gets a single Thread Case by its ID.
 */
const getThreadCaseById = async (req, res) => {
  const { id } = req.params;
  try {
    const threadCase = await prisma.threadCase.findUnique({
      where: { id: parseInt(id) },
      include: {
        iocs: true,
      },
    });
    if (!threadCase) {
      return res.status(404).json({ error: "Thread Case not found" });
    }
    res.status(200).json(threadCase);
  } catch (error) {
    console.error("Error fetching Thread Case:", error);
    res.status(500).json({ error: "Failed to fetch Thread Case" });
  }
};

/**
 * Updates a Thread Case by its ID.
 */
const updateThreadCase = async (req, res) => {
  const { id } = req.params;
  const {
    title,
    malware,
    date,
    description,
    impacted_os,
    impacted_services,
    mitre_techniques,
    ioc_indicators, // Expecting an array of indicator strings
    mitigation,
    reference_url,
  } = req.body;

  try {
    const updatedThreadCase = await prisma.$transaction(async (tx) => {
      //Get the IDs for the updated list of IOCs.
      const iocIdsToConnect = await findOrCreateIOCs(
        ioc_indicators,
        req.user.id
      );

      //Update the case, connecting the new set of IOCs.
      // Prisma's `set` operation will automatically handle connecting the new
      // IOCs and disconnecting any that are no longer in the list.
      const newThreadCase = await tx.threadCase.update({
        where: { id: parseInt(id) },
        data: {
          title,
          malware,
          date: new Date(date),
          description,
          impacted_os,
          impacted_services,
          mitre_techniques,
          mitigation,
          reference_url,
          iocs: {
            set: iocIdsToConnect.map((id) => ({ id })),
          },
        },
        include: {
          iocs: true,
        },
      });

      return newThreadCase;
    });

    res.status(200).json({
      message: "Thread Case updated successfully",
      data: updatedThreadCase,
    });
  } catch (error) {
    console.error("Error updating Thread Case:", error);
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Thread Case not found" });
    }
    res.status(500).json({ error: "Failed to update Thread Case" });
  }
};

/**
 * Deletes a Thread Case by its ID.
 */
const deleteThreadCase = async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.threadCase.delete({
      where: { id: parseInt(id) },
    });
    res.status(200).json({ message: "Thread Case deleted successfully" });
  } catch (error) {
    console.error("Error deleting Thread Case:", error);
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Thread Case not found" });
    }
    res.status(500).json({ error: "Failed to delete Thread Case" });
  }
};

/**
 * Scans for an IOC based on its indicator and updates it.
 */
const scanAndUpdateIOC = async (req, res) => {
  const { id } = req.params;
  const { description, verdictMalicious, fortinet, kaspersky, eset } = req.body;

  try {
    // Since indicator is not unique, we update all matching records.
    const updatedResult = await prisma.iOC.updateMany({
      where: { id: parseInt(id) },
      data: {
        description,
        verdictMalicious,
        fortinet,
        kaspersky,
        eset,
        updatedAt: new Date(),
      },
    });

    if (updatedResult.count === 0) {
      return res
        .status(404)
        .json({ error: "No IOCs found with that indicator" });
    }

    res.status(200).json({
      message: `${updatedResult.count} IOC(s) updated successfully after scan`,
    });
  } catch (error) {
    console.error("Error scanning and updating IOC:", error);
    res.status(500).json({ error: "Failed to update IOC" });
  }
};

/**
 * Scans for an IOC based on its indicator and updates it.
 */
const scanAndUpdateIOCIndicator = async (req, res) => {
  const { indicator } = req.params;
  const { description, verdictMalicious, fortinet, kaspersky, eset } = req.body;

  try {
    // Since indicator is not unique, we update all matching records.
    const updatedResult = await prisma.iOC.updateMany({
      where: { indicator: indicator },
      data: {
        description,
        verdictMalicious,
        fortinet,
        kaspersky,
        eset,
        updatedAt: new Date(),
      },
    });

    if (updatedResult.count === 0) {
      //   create new ioc
      const newIoc = await prisma.iOC.create({
        data: {
          indicator,
          description,
          verdictMalicious,
          fortinet,
          kaspersky,
          eset,
          updatedAt: new Date(),
        },
      });

      res.status(200).json({
        message: `${newIoc.name} IOC created successfully after scan`,
      });
    }

    res.status(200).json({
      message: `${updatedResult.count} IOC(s) updated successfully after scan`,
    });
  } catch (error) {
    console.error("Error scanning and updating IOC:", error);
    res.status(500).json({ error: "Failed to update IOC" });
  }
};

module.exports = {
  createThreadCase,
  getAllThreadCases,
  getThreadCaseById,
  updateThreadCase,
  deleteThreadCase,
  scanAndUpdateIOC,
  scanAndUpdateIOCIndicator,
};
