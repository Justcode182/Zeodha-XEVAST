CREATE TABLE `demo_orders` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`name` text NOT NULL,
	`qty` integer NOT NULL,
	`price_paise` integer NOT NULL,
	`mode` text NOT NULL,
	`timestamp` text NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `demo_sessions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `demo_orders_session_time` ON `demo_orders` (`session_id`,`timestamp`);--> statement-breakpoint
CREATE TABLE `demo_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`expires_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `demo_sessions_expiry` ON `demo_sessions` (`expires_at`);--> statement-breakpoint
CREATE TABLE `demo_transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`amount_paise` integer NOT NULL,
	`timestamp` text NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `demo_sessions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `demo_transactions_session_time` ON `demo_transactions` (`session_id`,`timestamp`);