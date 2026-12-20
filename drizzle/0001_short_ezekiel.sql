CREATE TABLE `assist_cache` (
	`key` text PRIMARY KEY NOT NULL,
	`item_id` text NOT NULL,
	`user_id` text NOT NULL,
	`data` text NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `IDX_assist_cache_item` ON `assist_cache` (`item_id`);