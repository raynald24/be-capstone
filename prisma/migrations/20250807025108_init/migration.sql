-- AlterTable
ALTER TABLE `ioc` MODIFY `userId` INTEGER NULL;

-- CreateTable
CREATE TABLE `thread_case` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(191) NOT NULL,
    `malware` VARCHAR(191) NULL,
    `date` DATETIME(3) NOT NULL,
    `description` TEXT NOT NULL,
    `impacted_os` VARCHAR(191) NULL,
    `impacted_services` VARCHAR(191) NULL,
    `mitre_techniques` JSON NULL,
    `mitigation` TEXT NULL,
    `reference_url` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_CaseToIOCs` (
    `A` INTEGER NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_CaseToIOCs_AB_unique`(`A`, `B`),
    INDEX `_CaseToIOCs_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `_CaseToIOCs` ADD CONSTRAINT `_CaseToIOCs_A_fkey` FOREIGN KEY (`A`) REFERENCES `ioc`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_CaseToIOCs` ADD CONSTRAINT `_CaseToIOCs_B_fkey` FOREIGN KEY (`B`) REFERENCES `thread_case`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
