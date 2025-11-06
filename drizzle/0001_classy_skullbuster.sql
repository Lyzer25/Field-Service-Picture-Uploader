CREATE TABLE `site_visit_folders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`drive_folder_id` varchar(255) NOT NULL,
	`folder_name` text NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `site_visit_folders_id` PRIMARY KEY(`id`),
	CONSTRAINT `site_visit_folders_drive_folder_id_unique` UNIQUE(`drive_folder_id`)
);
--> statement-breakpoint
CREATE TABLE `upload_folders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`site_visit_folder_id` int NOT NULL,
	`drive_folder_id` varchar(255) NOT NULL,
	`folder_name` text NOT NULL,
	`upload_token` varchar(64) NOT NULL,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `upload_folders_id` PRIMARY KEY(`id`),
	CONSTRAINT `upload_folders_drive_folder_id_unique` UNIQUE(`drive_folder_id`),
	CONSTRAINT `upload_folders_upload_token_unique` UNIQUE(`upload_token`)
);
--> statement-breakpoint
CREATE TABLE `upload_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`upload_folder_id` int NOT NULL,
	`file_name` text NOT NULL,
	`drive_file_id` varchar(255) NOT NULL,
	`uploaded_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `upload_history_id` PRIMARY KEY(`id`)
);
