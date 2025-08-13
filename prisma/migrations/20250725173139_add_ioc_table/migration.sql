-- CreateTable
CREATE TABLE `IOC` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `indicator` VARCHAR(255) NOT NULL,
    `description` TEXT NULL,
    `verdictMalicious` INTEGER NOT NULL DEFAULT 0,
    `fortinet` VARCHAR(100) NULL,
    `kaspersky` VARCHAR(100) NULL,
    `eset` VARCHAR(100) NULL,
    `userId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
