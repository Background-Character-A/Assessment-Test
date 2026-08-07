CREATE DATABASE IF NOT EXISTS umay_restaurant
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE umay_restaurant;

CREATE TABLE IF NOT EXISTS products (
  product_id   INT AUTO_INCREMENT PRIMARY KEY,
  product_name VARCHAR(100) NOT NULL,
  price        DECIMAL(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  order_id     INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(120) NOT NULL,
  total_amount DECIMAL(10, 2) NOT NULL,
  order_date   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  order_item_id INT AUTO_INCREMENT PRIMARY KEY,
  order_id      INT NOT NULL,
  product_id    INT NOT NULL,
  quantity      INT NOT NULL,
  line_total    DECIMAL(10, 2) NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders (order_id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products (product_id)
) ENGINE=InnoDB;

INSERT INTO products (product_id, product_name, price) VALUES
  (1, 'Lechon Kawali', 349.00),
  (2, 'Chicken Adobo', 215.00),
  (3, 'Inihaw na Liempo', 229.00),
  (4, 'Kare-Kare', 285.00),
  (5, 'Sinigang na Baboy', 199.00),
  (6, 'Bulalo', 249.00),
  (7, 'Tinolang Manok', 189.00),
  (8, 'Pancit Canton', 165.00),
  (9, 'Halo-Halo', 145.00),
  (10, 'Leche Flan', 95.00),
  (11, 'Turon', 85.00),
  (12, 'Sago''t Gulaman', 55.00),
  (13, 'Calamansi Iced Tea', 65.00),
  (14, 'Kapeng Barako', 75.00),
  (15, 'Halo Pitcher', 380.00)
ON DUPLICATE KEY UPDATE product_name = VALUES(product_name), price = VALUES(price);
