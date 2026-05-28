-- Создание базы данных
CREATE DATABASE IF NOT EXISTS `connect4_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `connect4_db`;

-- Создание таблицы пользователей
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT(11) AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) UNIQUE NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `city` VARCHAR(50) NOT NULL,
  `mmr` INT(11) DEFAULT 1000,
  `coins` INT(11) DEFAULT 200,
  `skin` VARCHAR(50) DEFAULT 'classic',
  `unlockedSkins` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
