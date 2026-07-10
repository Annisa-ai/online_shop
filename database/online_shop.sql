-- =============================================
-- Database: online_shop
-- Description: Database untuk sistem toko online
-- =============================================

CREATE DATABASE IF NOT EXISTS online_shop;
USE online_shop;

-- =============================================
-- Tabel: admins
-- Deskripsi: Menyimpan data admin untuk dashboard
-- =============================================
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL COMMENT 'Hash bcrypt',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- Tabel: categories
-- Deskripsi: Menyimpan kategori produk
-- =============================================
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- Tabel: products
-- Deskripsi: Menyimpan data produk
-- Relasi: category_id -> categories.id
-- =============================================
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(12, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    description TEXT,
    image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_products_category
        FOREIGN KEY (category_id) REFERENCES categories(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- Tabel: orders
-- Deskripsi: Menyimpan data pesanan
-- =============================================
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    customer_email VARCHAR(100) NOT NULL,
    customer_phone VARCHAR(20),
    shipping_address TEXT NOT NULL,
    total_amount DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') NOT NULL DEFAULT 'pending',
    payment_method ENUM('transfer', 'cod') NOT NULL DEFAULT 'transfer',
    payment_status ENUM('pending', 'unpaid', 'paid', 'failed') NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- Tabel: order_details
-- Deskripsi: Menyimpan detail item dalam setiap pesanan
-- Relasi: order_id -> orders.id, product_id -> products.id
-- =============================================
CREATE TABLE order_details (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(12, 2) NOT NULL,
    subtotal DECIMAL(12, 2) GENERATED ALWAYS AS (quantity * price) STORED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_order_details_order
        FOREIGN KEY (order_id) REFERENCES orders(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_order_details_product
        FOREIGN KEY (product_id) REFERENCES products(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- Tabel: wishlists
-- Deskripsi: Menyimpan daftar wishlist (favorit) pengguna
-- Relasi: product_id -> products.id
-- =============================================
CREATE TABLE wishlists (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_email VARCHAR(100) NOT NULL COMMENT 'Email pengguna (frontend user)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_wishlists_product
        FOREIGN KEY (product_id) REFERENCES products(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT uq_wishlists_user_product UNIQUE (user_email, product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- Index untuk optimasi query
-- =============================================
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);
CREATE INDEX idx_order_details_order ON order_details(order_id);
CREATE INDEX idx_order_details_product ON order_details(product_id);

-- =============================================
-- Sample Data: Admin (password: admin123)
-- Hash ini kompatibel dengan bcryptjs (prefix $2b$)
-- =============================================
INSERT INTO admins (nama, username, password) VALUES
('Admin Utama', 'admin', '$2b$10$s1StEm6s3YSBw3ATqEnAhuP3HJXtPpTcUdUPEZYPThlwrDvohMJhy');

-- =============================================
-- Sample Data: Kategori
-- =============================================
INSERT INTO categories (name, description) VALUES
('Elektronik', 'Produk elektronik dan gadget'),
('Pakaian', 'Pakaian pria, wanita, dan anak-anak'),
('Makanan & Minuman', 'Makanan ringan, minuman, dan bahan makanan'),
('Buku & Alat Tulis', 'Buku, novel, alat tulis kantor'),
('Perlengkapan Rumah', 'Peralatan rumah tangga dan dekorasi');

-- =============================================
-- Sample Data: Produk
-- =============================================
INSERT INTO products (category_id, name, price, stock, description) VALUES
(1, 'Smartphone XYZ', 2500000, 50, 'Smartphone dengan layar 6.5 inci dan RAM 4GB'),
(1, 'Laptop ABC', 8500000, 25, 'Laptop ringan untuk produktivitas sehari-hari'),
(1, 'Headphone Pro', 350000, 100, 'Headphone wireless dengan noise cancellation'),
(2, 'Kaos Polos', 75000, 200, 'Kaos katun 100% nyaman dipakai'),
(2, 'Jaket Denim', 250000, 75, 'Jaket denim premium bahan tebal'),
(2, 'Sepatu Olahraga', 300000, 60, 'Sepatu olahraga ringan dan nyaman'),
(3, 'Kopi Arabika', 45000, 150, 'Kopi arabika asli dari perkebunan lokal'),
(3, 'Cokelat Premium', 35000, 200, 'Cokelat dengan kakao 70%'),
(3, 'Keripik Singkong', 15000, 500, 'Keripik singkong pedas manis'),
(4, 'Novel Best Seller', 85000, 100, 'Novel fiksi terlaris tahun ini'),
(4, 'Buku Masak', 120000, 80, 'Resep masakan nusantara dan internasional'),
(4, 'Pensil Warna 24pcs', 45000, 300, 'Pensil warna 24 warna kualitas premium'),
(5, 'Lampu Hias', 175000, 40, 'Lampu hias minimalis untuk ruang tamu'),
(5, 'Vas Bunga', 95000, 55, 'Vas bunga keramik buatan tangan'),
(5, 'Set Peralatan Dapur', 425000, 30, 'Set peralatan dapur lengkap 15 item');

-- =============================================
-- Sample Data: Pesanan
-- =============================================
INSERT INTO orders (customer_name, customer_email, customer_phone, shipping_address, total_amount, status, payment_method, payment_status) VALUES
('Budi Santoso', 'budi@email.com', '081234567890', 'Jl. Merdeka No. 10, Jakarta', 2900000, 'delivered', 'transfer', 'paid'),
('Siti Rahayu', 'siti@email.com', '082345678901', 'Jl. Sudirman No. 25, Bandung', 725000, 'shipped', 'cod', 'unpaid'),
('Ahmad Hidayat', 'ahmad@email.com', '083456789012', 'Jl. Gatot Subroto No. 5, Surabaya', 95000, 'pending', 'transfer', 'pending');

-- =============================================
-- Sample Data: Detail Pesanan
-- =============================================
INSERT INTO order_details (order_id, product_id, quantity, price) VALUES
(1, 1, 1, 2500000),
(1, 3, 1, 350000),
(1, 9, 2, 15000),
(2, 5, 1, 250000),
(2, 6, 1, 300000),
(2, 7, 2, 45000),
(2, 8, 3, 35000),
(3, 5, 1, 95000);