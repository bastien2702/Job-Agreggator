CREATE DATABASE IF NOT EXISTS job_aggregator;
USE job_aggregator;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  clerk_id VARCHAR(255) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  personality VARCHAR(50) DEFAULT 'vert',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS offers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  company VARCHAR(255),
  location VARCHAR(255),
  contract_type VARCHAR(50),
  salary VARCHAR(100),
  description TEXT,
  source VARCHAR(100) DEFAULT 'welovedevs',
  ai_category VARCHAR(100) DEFAULT 'Opérations Aéro',
  relevance_score INT DEFAULT 70,
  ai_summary TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Migration pour bases existantes
DROP PROCEDURE IF EXISTS add_column_if_not_exists;
DELIMITER //
CREATE PROCEDURE add_column_if_not_exists()
BEGIN
  IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = 'job_aggregator' AND TABLE_NAME = 'offers' AND COLUMN_NAME = 'ai_category') THEN
    ALTER TABLE offers ADD COLUMN ai_category VARCHAR(100) DEFAULT 'Opérations Aéro';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = 'job_aggregator' AND TABLE_NAME = 'offers' AND COLUMN_NAME = 'relevance_score') THEN
    ALTER TABLE offers ADD COLUMN relevance_score INT DEFAULT 70;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = 'job_aggregator' AND TABLE_NAME = 'offers' AND COLUMN_NAME = 'ai_summary') THEN
    ALTER TABLE offers ADD COLUMN ai_summary TEXT;
  END IF;
END //
DELIMITER ;
CALL add_column_if_not_exists();
DROP PROCEDURE IF EXISTS add_column_if_not_exists;