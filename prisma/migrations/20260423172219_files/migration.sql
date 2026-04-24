-- CreateTable
CREATE TABLE `files` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(50) NULL,
    `resume_url` TEXT NULL,
    `resume_file_name` VARCHAR(255) NULL,
    `resume_file_size` BIGINT NULL,
    `resume_content_type` VARCHAR(100) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
