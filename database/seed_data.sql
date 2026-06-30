-- ============================================================
-- CariMakan — Data Awal (Seed)
-- Jalankan setelah schema.sql
-- ============================================================

USE carimakan_db;

-- ─── Roles ──────────────────────────────────────────────────
INSERT INTO roles (id, name, description) VALUES
(1, 'admin',  'Pengelola platform — akses penuh ke semua fitur'),
(2, 'user',   'Pembeli — dapat memesan makanan dan menulis ulasan'),
(3, 'owner',  'Pemilik restauran — mengelola menu dan pesanan masuk');

-- ─── Akun Default ───────────────────────────────────────────
-- Semua password: "password123" (sudah di-hash bcrypt, rounds=12)
-- GANTI password ini sebelum deploy ke produksi!
INSERT INTO users (id, role_id, name, email, password, is_active, is_verified, email_verified_at) VALUES
(1, 1, 'Super Admin',        'admin@carimakan.id',
 '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TsuY.lRDnl3AzJzCkOTLB2FjJu2.',
 1, 1, NOW()),
(2, 2, 'Budi Santoso',       'budi@example.com',
 '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TsuY.lRDnl3AzJzCkOTLB2FjJu2.',
 1, 1, NOW()),
(3, 3, 'Siti Nusantara',     'siti@warungsiti.com',
 '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TsuY.lRDnl3AzJzCkOTLB2FjJu2.',
 1, 1, NOW()),
(4, 3, 'Ahmad Bakso',        'ahmad@baksomania.com',
 '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TsuY.lRDnl3AzJzCkOTLB2FjJu2.',
 1, 1, NOW()),
(5, 2, 'Dewi Pratiwi',       'dewi@example.com',
 '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TsuY.lRDnl3AzJzCkOTLB2FjJu2.',
 1, 1, NOW());

-- ─── User Profiles ──────────────────────────────────────────
INSERT INTO user_profiles (user_id, gender) VALUES
(2, 'male'),
(5, 'female');

-- ─── Alamat Pembeli ─────────────────────────────────────────
INSERT INTO user_addresses (user_id, label, recipient_name, recipient_phone, full_address, city, district, is_primary) VALUES
(2, 'Rumah',  'Budi Santoso', '08123456789', 'Jl. Kemang Raya No. 10, Jakarta Selatan', 'Jakarta Selatan', 'Kemang', 1),
(5, 'Kantor', 'Dewi Pratiwi', '08198765432', 'Jl. Sudirman Kav. 52, Jakarta Pusat',    'Jakarta Pusat',   'Tanah Abang', 1);

-- ─── Kategori Makanan ───────────────────────────────────────
INSERT INTO categories (id, name, slug, icon, is_active, sort_order) VALUES
(1,  'Nasi',      'nasi',       '🍚', 1,  1),
(2,  'Mie',       'mie',        '🍜', 1,  2),
(3,  'Ayam',      'ayam',       '🍗', 1,  3),
(4,  'Seafood',   'seafood',    '🦐', 1,  4),
(5,  'Soto',      'soto',       '🍲', 1,  5),
(6,  'Bakso',     'bakso',      '🥣', 1,  6),
(7,  'Burger',    'burger',     '🍔', 1,  7),
(8,  'Pizza',     'pizza',      '🍕', 1,  8),
(9,  'Snack',     'snack',      '🍟', 1,  9),
(10, 'Minuman',   'minuman',    '🧃', 1, 10),
(11, 'Dessert',   'dessert',    '🍰', 1, 11),
(12, 'Vegetarian','vegetarian', '🥗', 1, 12);

-- ─── Restauran Contoh ───────────────────────────────────────
INSERT INTO restaurants (id, owner_id, name, slug, description, phone, email, full_address, city, district, is_open, is_verified, rating_average, estimated_delivery_time) VALUES
(1, 3, 'Warung Bu Siti', 'warung-bu-siti',
 'Masakan rumahan otentik dengan cita rasa Jawa yang lezat.',
 '08123000001', 'siti@warungsiti.com',
 'Jl. Pasar Minggu No. 5, Jakarta Selatan', 'Jakarta Selatan', 'Pasar Minggu',
 1, 1, 4.70, 25),
(2, 4, 'Bakso Mania Pak Ahmad', 'bakso-mania-pak-ahmad',
 'Bakso segar dengan kuah kaldu sapi asli, tersedia aneka topping.',
 '08123000002', 'ahmad@baksomania.com',
 'Jl. Mampang Prapatan No. 12, Jakarta Selatan', 'Jakarta Selatan', 'Mampang Prapatan',
 1, 1, 4.50, 20);

-- ─── Menu Makanan Contoh ─────────────────────────────────────
INSERT INTO foods (restaurant_id, category_id, name, slug, description, price, is_available, rating_average) VALUES
-- Warung Bu Siti
(1, 1, 'Nasi Gudeg Komplit',   'nasi-gudeg-komplit',   'Gudeg jogja dengan krecek, ayam, dan telur.',       25000, 1, 4.8),
(1, 1, 'Nasi Pecel Sayur',     'nasi-pecel-sayur',     'Sayuran segar dengan bumbu kacang yang khas.',       18000, 1, 4.6),
(1, 3, 'Ayam Bakar Kecap',     'ayam-bakar-kecap',     'Ayam kampung dibakar dengan kecap manis harum.',    28000, 1, 4.7),
(1, 10, 'Es Teh Manis',        'es-teh-manis',          'Teh segar dengan gula aren.',                        5000, 1, 4.5),
-- Bakso Mania
(2, 6, 'Bakso Spesial',        'bakso-spesial',         'Bakso urat + halus + tahu, kuah kaldu sapi.',       22000, 1, 4.6),
(2, 6, 'Bakso Mercon Super',   'bakso-mercon-super',    'Bakso pedas ekstra dengan isi kejutan.',             27000, 1, 4.4),
(2, 2, 'Mie Ayam Pangsit',     'mie-ayam-pangsit',      'Mie keriting dengan topping ayam dan pangsit goreng.',20000, 1, 4.5),
(2, 10, 'Es Jeruk Segar',      'es-jeruk-segar',        'Jeruk peras langsung, dingin menyegarkan.',           7000, 1, 4.7);

-- ─── Voucher Contoh ──────────────────────────────────────────
INSERT INTO vouchers (restaurant_id, code, description, discount_type, discount_value, min_order, max_discount, quota, valid_from, valid_until, is_active) VALUES
(NULL, 'CARIMAKAN10', 'Diskon 10% untuk semua pesanan (platform)', 'percentage', 10, 30000, 20000, 500, NOW(), DATE_ADD(NOW(), INTERVAL 3 MONTH), 1),
(1,    'SITI15',      'Diskon 15% di Warung Bu Siti',              'percentage', 15, 20000, 15000, 100, NOW(), DATE_ADD(NOW(), INTERVAL 1 MONTH), 1),
(NULL, 'GRATIS5K',    'Gratis ongkir Rp 5.000',                    'fixed',       5000, 25000, NULL, 200, NOW(), DATE_ADD(NOW(), INTERVAL 2 MONTH), 1);
