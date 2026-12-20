CREATE TABLE `assist_feedback` (
	`user_id` text NOT NULL,
	`item_id` text NOT NULL,
	`kind` text NOT NULL,
	`key` text NOT NULL,
	`action` text NOT NULL,
	`created_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `item_id`, `kind`, `key`)
);
--> statement-breakpoint
CREATE INDEX `IDX_assist_feedback_item` ON `assist_feedback` (`user_id`,`item_id`);