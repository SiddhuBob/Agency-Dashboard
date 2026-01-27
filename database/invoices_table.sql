-- Create invoices table
CREATE TABLE IF NOT EXISTS `invoices` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `invoice_url` VARCHAR(500) NOT NULL COMMENT 'PDF file path/URL',
  `client_id` INT(11) NOT NULL COMMENT 'Reference to users table',
  `package_id` INT(11) NOT NULL COMMENT 'Reference to packages table',
  `onboard_id` INT(11) NOT NULL COMMENT 'Reference to onboard_clients table',
  `invoice_no` VARCHAR(100) NOT NULL COMMENT 'Invoice number (e.g., INV-2024-001)',
  `invoice_date` DATE NOT NULL COMMENT 'Invoice date',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation timestamp',
  `updated_at` TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP COMMENT 'Record update timestamp',
  PRIMARY KEY (`id`),
  KEY `idx_client_id` (`client_id`),
  KEY `idx_package_id` (`package_id`),
  KEY `idx_onboard_id` (`onboard_id`),
  KEY `idx_invoice_no` (`invoice_no`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `fk_invoices_client` FOREIGN KEY (`client_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_invoices_package` FOREIGN KEY (`package_id`) REFERENCES `packages` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_invoices_onboard` FOREIGN KEY (`onboard_id`) REFERENCES `onboard_clients` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Invoice records table';

-- Optional: Create index for faster searches
CREATE INDEX `idx_invoice_date` ON `invoices` (`invoice_date`);
CREATE INDEX `idx_client_package` ON `invoices` (`client_id`, `package_id`);

