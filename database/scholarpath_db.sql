SET FOREIGN_KEY_CHECKS=0;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

CREATE DATABASE IF NOT EXISTS `scholarpath_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `scholarpath_db`;

CREATE TABLE `roadmap_tasks` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `task_key` varchar(100) NOT NULL,
  `title` varchar(255) NOT NULL,
  `category` enum('research','study_abroad') NOT NULL,
  `is_completed` tinyint(1) NOT NULL DEFAULT 0,
  `completed_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `saved_papers` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `paper_id` varchar(191) NOT NULL,
  `title` text NOT NULL,
  `paper_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`paper_data`)),
  `reading_status` varchar(30) NOT NULL DEFAULT 'To Read',
  `notes` text DEFAULT NULL,
  `collection_name` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `saved_scholarships` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `scholarship_id` varchar(191) NOT NULL,
  `title` text NOT NULL,
  `scholarship_data` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`scholarship_data`)),
  `application_status` enum('Interested','Preparing','Applied','Accepted','Rejected') NOT NULL DEFAULT 'Interested',
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `scholarship_catalog` (
  `id` int(10) UNSIGNED NOT NULL,
  `scholarship_code` varchar(191) NOT NULL,
  `scholarship_name` varchar(255) NOT NULL,
  `provider` varchar(255) NOT NULL,
  `country` varchar(100) NOT NULL,
  `study_levels` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`study_levels`)),
  `academic_fields` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`academic_fields`)),
  `eligible_nationalities` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`eligible_nationalities`)),
  `funding_type` enum('Fully Funded','Partially Funded','Tuition Only','Unknown') NOT NULL DEFAULT 'Unknown',
  `tuition_coverage` text DEFAULT NULL,
  `living_allowance` text DEFAULT NULL,
  `other_benefits` text DEFAULT NULL,
  `description` text NOT NULL,
  `eligibility_requirements` text DEFAULT NULL,
  `required_documents` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`required_documents`)),
  `application_open_date` date DEFAULT NULL,
  `application_deadline` date DEFAULT NULL,
  `application_cycle` varchar(100) DEFAULT NULL,
  `official_url` varchar(2048) NOT NULL,
  `additional_source_url` varchar(2048) DEFAULT NULL,
  `last_verified_date` date DEFAULT NULL,
  `verification_status` enum('Pending','Verified','Needs Review') NOT NULL DEFAULT 'Pending',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `scholarship_catalog` (`id`, `scholarship_code`, `scholarship_name`, `provider`, `country`, `study_levels`, `academic_fields`, `eligible_nationalities`, `funding_type`, `tuition_coverage`, `living_allowance`, `other_benefits`, `description`, `eligibility_requirements`, `required_documents`, `application_open_date`, `application_deadline`, `application_cycle`, `official_url`, `additional_source_url`, `last_verified_date`, `verification_status`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'si-global-professionals', 'SI Scholarship for Global Professionals', 'Swedish Institute', 'Sweden', '[\"Master\'s\"]', NULL, NULL, 'Fully Funded', 'Full tuition coverage', 'Living-cost support included', NULL, 'A scholarship supporting international professionals pursuing eligible masters programmes in Sweden.', 'Eligible citizenship, eligible masters programme, previous work experience and leadership experience. Check current provider requirements.', NULL, NULL, NULL, NULL, 'https://si.se/en/', 'https://www.kth.se/en/studies/master/admissions/scholarships', '2026-12-07', 'Needs Review', 1, '2026-12-07 14:36:56', '2026-12-07 14:36:56'),
(2, 'kth-masters-scholarship', 'KTH Scholarship', 'KTH Royal Institute of Technology', 'Sweden', '[\"Master\'s\"]', NULL, NULL, 'Tuition Only', 'Full tuition coverage, subject to continuation requirements', 'Not included', NULL, 'A merit-based scholarship for eligible international masters applicants at KTH.', 'Applicants must be liable for tuition fees, select KTH as their first choice and pay the application fee. Programme restrictions apply.', '[\"University admission application documents\"]', '2026-12-01', '2027-01-15', '2027', 'https://www.kth.se/en/studies/master/admissions/scholarships/kth-scholarship-1.72827', NULL, '2026-12-07', 'Verified', 1, '2026-12-07 14:36:56', '2026-12-07 14:36:56'),
(3, 'chevening-scholarship', 'Chevening Scholarship', 'Chevening', 'United Kingdom', '[\"Master\'s\"]', NULL, NULL, 'Fully Funded', 'Tuition support subject to award conditions', 'Monthly living allowance', 'Travel, visa and arrival support', 'An international scholarship programme supporting postgraduate education and professional leadership development in the United Kingdom.', 'Applicants must satisfy current citizenship, academic, course and programme eligibility requirements. Check award conditions and any tuition limits.', NULL, NULL, NULL, NULL, 'https://www.chevening.org/faqs/what-does-a-chevening-scholarship-cover/', 'https://www.chevening.org/', '2026-12-07', 'Needs Review', 1, '2026-12-07 16:15:30', '2026-12-07 16:15:30'),
(4, 'daad-epos', 'DAAD Development-Related Postgraduate Courses', 'German Academic Exchange Service', 'Germany', '[\"Master\'s\", \"PhD\"]', NULL, NULL, 'Unknown', 'Confirm tuition arrangements for the selected programme', 'Monthly scholarship allowance', 'Insurance and travel support; additional benefits may apply', 'Development-focused postgraduate funding for qualified professionals pursuing selected programmes in Germany.', 'Applicants must come from eligible countries, hold a relevant academic qualification and have at least two years of professional experience. Doctoral funding is exceptional.', NULL, NULL, NULL, NULL, 'https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database?detail=50076777', NULL, '2026-12-07', 'Needs Review', 1, '2026-12-07 16:15:30', '2026-12-07 16:15:30'),
(5, 'erasmus-mundus-joint-masters', 'Erasmus Mundus Joint Masters Scholarship', 'European Union', 'Europe', '[\"Master\'s\"]', NULL, NULL, 'Fully Funded', 'Programme participation costs covered for scholarship recipients', 'Living allowance included', 'Support towards travel and visa expenses', 'Competitive international scholarships for joint masters programmes delivered by multiple higher education institutions.', 'Applicants must satisfy the entry and scholarship requirements of their chosen joint masters programme. Scholarship availability varies by programme.', NULL, NULL, NULL, NULL, 'https://erasmus-plus.ec.europa.eu/opportunities/individuals/students/erasmus-mundus-joint-masters', NULL, '2026-12-07', 'Needs Review', 1, '2026-12-07 16:15:30', '2026-12-07 16:15:30'),
(6, 'global-korea-scholarship', 'Global Korea Scholarship (GKS)', 'National Institute for International Education', 'South Korea', '[\"Bachelor\'s\", \"Master\'s\", \"PhD\"]', NULL, NULL, 'Fully Funded', 'Tuition support included', 'Monthly allowance included', 'Airfare and Korean language training', 'A Korean government scholarship supporting international students at participating higher education institutions across multiple academic disciplines.', 'Applicants must meet the nationality, academic performance, age and educational requirements of the relevant application track and study level.', NULL, NULL, NULL, NULL, 'https://www.studyinkorea.go.kr/en/plan/scholarship.do', NULL, '2026-12-07', 'Needs Review', 1, '2026-12-07 16:15:30', '2026-12-07 16:15:30'),
(7, 'turkiye-scholarships', 'Turkiye Scholarships', 'Presidency for Turks Abroad and Related Communities', 'Turkey', '[\"Bachelor\'s\", \"Master\'s\", \"PhD\"]', NULL, NULL, 'Fully Funded', 'Tuition fees covered', 'Monthly stipend and accommodation support', 'Health insurance, language training and flight support', 'Government-funded international degree scholarships covering a range of academic disciplines and participating universities in Turkey.', 'Applicants must satisfy citizenship, age and academic requirements. Available subjects depend on study level and programme. Graduate health sciences are excluded under the published full-time programme rules.', NULL, NULL, NULL, NULL, 'https://www.turkiyeburslari.gov.tr/fulltimeprograms', 'https://www.turkiyeburslari.gov.tr/scholarshipsprograms', '2026-12-07', 'Needs Review', 1, '2026-12-07 16:15:30', '2026-12-07 16:15:30'),
(8, 'stipendium-hungaricum', 'Stipendium Hungaricum Scholarship', 'Tempus Public Foundation', 'Hungary', '[\"Bachelor\'s\", \"Master\'s\", \"PhD\"]', NULL, NULL, 'Partially Funded', 'Tuition fees covered', 'Monthly stipend and accommodation contribution; additional personal funds may be necessary', 'Medical insurance and accommodation support', 'An international scholarship programme supporting degree studies at participating Hungarian higher education institutions.', 'Eligibility depends on the sending partner, available study programmes, academic qualifications and current application requirements.', NULL, NULL, NULL, NULL, 'https://stipendiumhungaricum.hu/about/', 'https://stipendiumhungaricum.hu/', '2026-12-07', 'Needs Review', 1, '2026-12-07 16:15:30', '2026-12-07 16:15:30');

CREATE TABLE `student_profiles` (
  `user_id` int(11) NOT NULL,
  `education_level` varchar(100) DEFAULT NULL,
  `institution` varchar(255) DEFAULT NULL,
  `academic_field` varchar(150) DEFAULT NULL,
  `cgpa` varchar(20) DEFAULT NULL,
  `grading_scale` varchar(20) DEFAULT NULL,
  `graduation_year` varchar(10) DEFAULT NULL,
  `strengths` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`strengths`)),
  `research_interests` text DEFAULT NULL,
  `target_degree` varchar(100) DEFAULT NULL,
  `preferred_countries` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`preferred_countries`)),
  `funding_preference` varchar(100) DEFAULT NULL,
  `tuition_budget` varchar(50) DEFAULT NULL,
  `language_test` varchar(100) DEFAULT NULL,
  `onboarding_completed` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `university_applications` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `university_id` varchar(100) NOT NULL,
  `application_status` enum('Interested','Preparing','Applied','Accepted','Rejected') NOT NULL DEFAULT 'Interested',
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `users` (
  `id` int(10) UNSIGNED NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(191) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


ALTER TABLE `roadmap_tasks`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_task` (`user_id`,`task_key`);

ALTER TABLE `saved_papers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_saved_paper` (`user_id`,`paper_id`);

ALTER TABLE `saved_scholarships`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_scholarship` (`user_id`,`scholarship_id`);

ALTER TABLE `scholarship_catalog`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `scholarship_code` (`scholarship_code`),
  ADD KEY `idx_country` (`country`),
  ADD KEY `idx_funding_type` (`funding_type`),
  ADD KEY `idx_deadline` (`application_deadline`);

ALTER TABLE `student_profiles`
  ADD PRIMARY KEY (`user_id`);

ALTER TABLE `university_applications`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_user_university` (`user_id`,`university_id`);

ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);


ALTER TABLE `roadmap_tasks`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `saved_papers`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `saved_scholarships`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `scholarship_catalog`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `university_applications`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

ALTER TABLE `users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;


ALTER TABLE `roadmap_tasks`
  ADD CONSTRAINT `roadmap_tasks_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `saved_papers`
  ADD CONSTRAINT `fk_saved_papers_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `saved_scholarships`
  ADD CONSTRAINT `fk_saved_scholarship_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `university_applications`
  ADD CONSTRAINT `fk_university_application_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
SET FOREIGN_KEY_CHECKS=1;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
