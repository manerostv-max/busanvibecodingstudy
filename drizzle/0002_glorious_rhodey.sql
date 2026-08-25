ALTER TABLE `posts` ADD `content_format` text DEFAULT 'plain' NOT NULL;--> statement-breakpoint
ALTER TABLE `posts` ADD `font_size` integer DEFAULT 19 NOT NULL;--> statement-breakpoint
ALTER TABLE `posts` ADD `image_url` text;--> statement-breakpoint
ALTER TABLE `posts` ADD `link_url` text;--> statement-breakpoint
ALTER TABLE `posts` ADD `link_text` text;