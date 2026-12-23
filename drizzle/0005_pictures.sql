CREATE TABLE `pictures` (
	`item_id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`type` text NOT NULL,
	`bytes` blob NOT NULL
);
--> statement-breakpoint
CREATE INDEX `IDX_pictures_user` ON `pictures` (`user_id`);