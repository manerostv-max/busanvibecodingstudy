CREATE TABLE `schedules` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`date` text NOT NULL,
	`day` text NOT NULL,
	`time` text NOT NULL,
	`title` text NOT NULL,
	`place` text NOT NULL,
	`detail` text DEFAULT '' NOT NULL,
	`tone` text DEFAULT 'blue' NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
INSERT INTO `schedules` (`date`, `day`, `time`, `title`, `place`, `detail`, `tone`, `sort_order`) VALUES ('08.30', '일', '13:00–17:00', '개인 프로젝트 함께하기', '헤베스라운지 · 부산진구', '각자 만들고 싶은 것을 소개하고, 함께 작업하는 오후 모임', 'blue', 0);
--> statement-breakpoint
INSERT INTO `schedules` (`date`, `day`, `time`, `title`, `place`, `detail`, `tone`, `sort_order`) VALUES ('다음 일정', '예정', '공지 예정', '바이브코딩 이야기 모임', '부산 지역 스터디 공간', '아이디어와 인사이트를 나누며 다음 프로젝트를 찾아보는 시간', 'mint', 1);
--> statement-breakpoint
ALTER TABLE `posts` ADD `views` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `posts` ADD `likes` integer DEFAULT 0 NOT NULL;
