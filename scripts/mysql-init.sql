-- DBMonitor MySQL init script
CREATE DATABASE IF NOT EXISTS dbmonitor CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE dbmonitor;

-- Sample schema (expand per feature development)
CREATE TABLE IF NOT EXISTS users (
  id         VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  username   VARCHAR(50) UNIQUE NOT NULL,
  password   VARCHAR(255) NOT NULL,
  role       ENUM('admin','viewer') DEFAULT 'viewer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS alert_rules (
  id        VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
  metric    VARCHAR(100) NOT NULL,
  threshold DECIMAL(10,2) NOT NULL,
  severity  ENUM('critical','warning','info') NOT NULL,
  engine    ENUM('mysql','mongodb') NOT NULL,
  enabled   BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
