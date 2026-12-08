CREATE DATABASE IF NOT EXISTS terracotta_store
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE terracotta_store;

CREATE TABLE IF NOT EXISTS admins (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_admins_username (username)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_number VARCHAR(40) NOT NULL,
  buyer_name VARCHAR(100) NOT NULL,
  game_id VARCHAR(40) NOT NULL,
  game_name VARCHAR(80) NOT NULL,
  game_user_id VARCHAR(12) NOT NULL,
  server_id VARCHAR(5) NULL,
  item_id VARCHAR(32) NOT NULL,
  item_name VARCHAR(100) NOT NULL,
  item_price INT UNSIGNED NOT NULL,
  service_fee INT UNSIGNED NOT NULL,
  total_amount INT UNSIGNED NOT NULL,
  payment_method VARCHAR(24) NOT NULL DEFAULT 'QRIS_SIMULASI',
  status VARCHAR(32) NOT NULL DEFAULT 'SIMULASI_BERHASIL',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_orders_order_number (order_number),
  KEY idx_orders_created_at (created_at),
  KEY idx_orders_buyer_name (buyer_name)
) ENGINE=InnoDB;
