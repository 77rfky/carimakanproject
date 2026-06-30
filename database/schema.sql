-- ============================================================
-- CariMakan Database Schema
-- Database: carimakan_db
-- Versi: 1.0
-- Dibuat: 2026
-- ============================================================

CREATE DATABASE IF NOT EXISTS carimakan_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE carimakan_db;

-- ============================================================
-- TABEL 1: roles
-- Menyimpan peran pengguna dalam sistem
-- Nilai: admin (pengelola), owner (restauran), user (pembeli)
-- ============================================================
CREATE TABLE roles (
    id          INT UNSIGNED     NOT NULL AUTO_INCREMENT,
    name        VARCHAR(50)      NOT NULL UNIQUE
                                 COMMENT 'Nama role: admin, owner, user',
    description VARCHAR(100)     NULL,
    created_at  TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABEL 2: users
-- Akun login semua pengguna (pengunjung, pembeli, penjual, admin)
-- ============================================================
CREATE TABLE users (
    id                          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    role_id                     INT UNSIGNED  NOT NULL DEFAULT 2
                                              COMMENT 'FK ke roles (1=admin, 2=user, 3=owner)',
    name                        VARCHAR(100)  NOT NULL,
    email                       VARCHAR(191)  NOT NULL UNIQUE,
    password                    VARCHAR(255)  NOT NULL,
    phone                       VARCHAR(20)   NULL,
    is_active                   TINYINT(1)    NOT NULL DEFAULT 1,
    is_verified                 TINYINT(1)    NOT NULL DEFAULT 0,
    email_verified_at           TIMESTAMP     NULL,
    email_verification_token    VARCHAR(255)  NULL,
    email_verification_expires  TIMESTAMP     NULL,
    password_reset_token        VARCHAR(255)  NULL,
    password_reset_expires      TIMESTAMP     NULL,
    last_login                  TIMESTAMP     NULL,
    deleted_at                  TIMESTAMP     NULL    COMMENT 'Soft delete',
    created_at                  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at                  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_users_role_id  (role_id),
    INDEX idx_users_email    (email),
    INDEX idx_users_deleted  (deleted_at),
    CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABEL 3: user_profiles
-- Informasi profil tambahan untuk pembeli
-- ============================================================
CREATE TABLE user_profiles (
    id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    user_id     INT UNSIGNED  NOT NULL UNIQUE,
    avatar      VARCHAR(255)  NULL,
    gender      ENUM('male','female','other') NULL,
    birth_date  DATE          NULL,
    created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_profiles_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABEL 4: user_addresses
-- Alamat pengiriman yang disimpan oleh pembeli
-- ============================================================
CREATE TABLE user_addresses (
    id            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    user_id       INT UNSIGNED  NOT NULL,
    label         VARCHAR(50)   NOT NULL DEFAULT 'Rumah'
                                COMMENT 'Rumah, Kantor, dll',
    recipient_name  VARCHAR(100) NOT NULL,
    recipient_phone VARCHAR(20)  NOT NULL,
    full_address  TEXT          NOT NULL,
    province      VARCHAR(100)  NULL,
    city          VARCHAR(100)  NULL,
    district      VARCHAR(100)  NULL,
    postal_code   VARCHAR(10)   NULL,
    latitude      DECIMAL(10,8) NULL,
    longitude     DECIMAL(11,8) NULL,
    is_primary    TINYINT(1)    NOT NULL DEFAULT 0,
    created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_addresses_user (user_id),
    CONSTRAINT fk_addresses_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABEL 5: restaurants
-- Data restoran/penjual yang terdaftar
-- ============================================================
CREATE TABLE restaurants (
    id                      INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    owner_id                INT UNSIGNED    NOT NULL
                                            COMMENT 'FK ke users (role=owner)',
    name                    VARCHAR(150)    NOT NULL,
    slug                    VARCHAR(200)    NOT NULL UNIQUE,
    description             TEXT            NULL,
    phone                   VARCHAR(20)     NULL,
    email                   VARCHAR(191)    NULL,
    image                   VARCHAR(255)    NULL    COMMENT 'Logo restoran',
    banner                  VARCHAR(255)    NULL    COMMENT 'Banner/cover restoran',
    ktp_image               VARCHAR(255)    NULL    COMMENT 'Foto KTP pemilik',
    bank_name               VARCHAR(50)     NULL    COMMENT 'Nama Bank',
    bank_account            VARCHAR(50)     NULL    COMMENT 'Nomor Rekening',
    bank_account_name       VARCHAR(100)    NULL    COMMENT 'Nama Pemilik Rekening',
    full_address            TEXT            NOT NULL,
    city                    VARCHAR(100)    NULL,
    district                VARCHAR(100)    NULL,
    postal_code             VARCHAR(10)     NULL,
    latitude                DECIMAL(10,8)   NULL,
    longitude               DECIMAL(11,8)   NULL,
    opening_time            TIME            NULL,
    closing_time            TIME            NULL,
    is_open                 TINYINT(1)      NOT NULL DEFAULT 1,
    is_verified             TINYINT(1)      NOT NULL DEFAULT 0
                                            COMMENT 'Diverifikasi oleh pengelola/admin',
    rating_average          DECIMAL(3,2)    NOT NULL DEFAULT 0.00,
    total_reviews           INT UNSIGNED    NOT NULL DEFAULT 0,
    min_order               INT UNSIGNED    NOT NULL DEFAULT 0
                                            COMMENT 'Minimum pesanan (IDR)',
    estimated_delivery_time INT UNSIGNED    NOT NULL DEFAULT 30
                                            COMMENT 'Estimasi pengiriman (menit)',
    deleted_at              TIMESTAMP       NULL,
    created_at              TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_restaurants_owner   (owner_id),
    INDEX idx_restaurants_slug    (slug),
    INDEX idx_restaurants_city    (city),
    CONSTRAINT fk_restaurants_owner FOREIGN KEY (owner_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABEL 6: categories
-- Kategori makanan (Nasi, Mie, Minuman, Snack, dll)
-- ============================================================
CREATE TABLE categories (
    id         INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    name       VARCHAR(100)  NOT NULL UNIQUE,
    slug       VARCHAR(120)  NOT NULL UNIQUE,
    icon       VARCHAR(10)   NULL    COMMENT 'Emoji ikon kategori',
    image      VARCHAR(255)  NULL,
    is_active  TINYINT(1)    NOT NULL DEFAULT 1,
    sort_order INT           NOT NULL DEFAULT 0,
    created_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABEL 7: foods
-- Menu makanan yang dijual oleh setiap restoran
-- ============================================================
CREATE TABLE foods (
    id             INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    restaurant_id  INT UNSIGNED    NOT NULL,
    category_id    INT UNSIGNED    NOT NULL,
    name           VARCHAR(150)    NOT NULL,
    slug           VARCHAR(200)    NOT NULL UNIQUE,
    description    TEXT            NULL,
    price          INT UNSIGNED    NOT NULL         COMMENT 'Harga normal (IDR)',
    promo_price    INT UNSIGNED    NULL             COMMENT 'Harga promo (IDR), NULL jika tidak promo',
    image          VARCHAR(255)    NULL,
    ingredients    TEXT            NULL             COMMENT 'Daftar bahan-bahan dalam format JSON',
    recipe_video   VARCHAR(255)    NULL             COMMENT 'URL YouTube video resep',
    stock          INT UNSIGNED    NOT NULL DEFAULT 0,
    is_available   TINYINT(1)      NOT NULL DEFAULT 1,
    is_featured    TINYINT(1)      NOT NULL DEFAULT 0,
    rating_average DECIMAL(3,2)    NOT NULL DEFAULT 0.00,
    total_reviews  INT UNSIGNED    NOT NULL DEFAULT 0,
    total_sold     INT UNSIGNED    NOT NULL DEFAULT 0,
    deleted_at     TIMESTAMP       NULL,
    created_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_foods_restaurant (restaurant_id),
    INDEX idx_foods_category   (category_id),
    INDEX idx_foods_slug       (slug),
    CONSTRAINT fk_foods_restaurant FOREIGN KEY (restaurant_id) REFERENCES restaurants (id),
    CONSTRAINT fk_foods_category   FOREIGN KEY (category_id)   REFERENCES categories (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABEL 8: carts
-- Keranjang belanja aktif per pengguna (1 keranjang = 1 restoran)
-- ============================================================
CREATE TABLE carts (
    id            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    user_id       INT UNSIGNED  NOT NULL UNIQUE
                                COMMENT '1 user hanya punya 1 keranjang aktif',
    restaurant_id INT UNSIGNED  NOT NULL,
    created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_carts_user       FOREIGN KEY (user_id)       REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_carts_restaurant FOREIGN KEY (restaurant_id) REFERENCES restaurants (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABEL 9: cart_items
-- Item yang ada di dalam keranjang belanja
-- ============================================================
CREATE TABLE cart_items (
    id       INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    cart_id  INT UNSIGNED  NOT NULL,
    food_id  INT UNSIGNED  NOT NULL,
    quantity INT UNSIGNED  NOT NULL DEFAULT 1,
    notes    TEXT          NULL     COMMENT 'Catatan khusus per item',
    PRIMARY KEY (id),
    UNIQUE KEY uq_cart_food (cart_id, food_id),
    CONSTRAINT fk_cart_items_cart FOREIGN KEY (cart_id) REFERENCES carts (id) ON DELETE CASCADE,
    CONSTRAINT fk_cart_items_food FOREIGN KEY (food_id) REFERENCES foods (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABEL 10: orders
-- Pesanan yang telah dibuat oleh pembeli
-- ============================================================
CREATE TABLE orders (
    id                    INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    order_number          VARCHAR(50)     NOT NULL UNIQUE
                                          COMMENT 'Nomor unik pesanan, contoh: ORD-20260630-001',
    user_id               INT UNSIGNED    NOT NULL,
    restaurant_id         INT UNSIGNED    NOT NULL,
    voucher_id            INT UNSIGNED    NULL,
    -- Snapshot alamat pengiriman saat order dibuat
    recipient_name        VARCHAR(100)    NOT NULL,
    recipient_phone       VARCHAR(20)     NOT NULL,
    full_address          TEXT            NOT NULL,
    city                  VARCHAR(100)    NULL,
    -- Rincian harga
    subtotal              INT UNSIGNED    NOT NULL COMMENT 'Total sebelum diskon & ongkir (IDR)',
    delivery_fee          INT UNSIGNED    NOT NULL DEFAULT 0,
    service_fee           INT UNSIGNED    NOT NULL DEFAULT 2000,
    discount_amount       INT UNSIGNED    NOT NULL DEFAULT 0,
    total_amount          INT UNSIGNED    NOT NULL COMMENT 'Grand total yang harus dibayar (IDR)',
    -- Status pesanan
    order_status          ENUM('pending','confirmed','preparing','ready','delivering','completed','cancelled')
                                          NOT NULL DEFAULT 'pending',
    notes                 TEXT            NULL     COMMENT 'Catatan dari pembeli',
    cancelled_reason      TEXT            NULL,
    estimated_delivery_at TIMESTAMP       NULL,
    delivered_at          TIMESTAMP       NULL,
    created_at            TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_orders_user       (user_id),
    INDEX idx_orders_restaurant (restaurant_id),
    INDEX idx_orders_status     (order_status),
    INDEX idx_orders_number     (order_number),
    CONSTRAINT fk_orders_user       FOREIGN KEY (user_id)       REFERENCES users (id),
    CONSTRAINT fk_orders_restaurant FOREIGN KEY (restaurant_id) REFERENCES restaurants (id),
    CONSTRAINT fk_orders_voucher    FOREIGN KEY (voucher_id)    REFERENCES vouchers (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABEL 11: order_items
-- Item makanan dalam setiap pesanan (snapshot harga saat order)
-- ============================================================
CREATE TABLE order_items (
    id         INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    order_id   INT UNSIGNED  NOT NULL,
    food_id    INT UNSIGNED  NOT NULL,
    -- Snapshot data makanan saat order dibuat
    food_name  VARCHAR(150)  NOT NULL,
    food_image VARCHAR(255)  NULL,
    food_price INT UNSIGNED  NOT NULL,
    quantity   INT UNSIGNED  NOT NULL,
    subtotal   INT UNSIGNED  NOT NULL,
    notes      TEXT          NULL,
    created_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_order_items_order (order_id),
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
    CONSTRAINT fk_order_items_food  FOREIGN KEY (food_id)  REFERENCES foods (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABEL 12: payments
-- Transaksi pembayaran untuk setiap pesanan (via Midtrans)
-- ============================================================
CREATE TABLE payments (
    id                INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    order_id          INT UNSIGNED  NOT NULL UNIQUE,
    transaction_id    VARCHAR(100)  NULL UNIQUE COMMENT 'ID transaksi dari Midtrans',
    snap_token        TEXT          NULL,
    payment_type      VARCHAR(50)   NULL    COMMENT 'gopay, bca_va, bni_va, dll',
    payment_status    ENUM('pending','settlement','capture','deny','cancel','expire','refund')
                                    NOT NULL DEFAULT 'pending',
    gross_amount      INT UNSIGNED  NOT NULL,
    va_number         VARCHAR(50)   NULL,
    bank              VARCHAR(20)   NULL,
    paid_at           TIMESTAMP     NULL,
    expired_at        TIMESTAMP     NULL,
    created_at        TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_payments_order FOREIGN KEY (order_id) REFERENCES orders (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABEL 13: vouchers
-- Kode promo/diskon yang dibuat oleh admin atau restoran
-- ============================================================
CREATE TABLE vouchers (
    id               INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    restaurant_id    INT UNSIGNED  NULL     COMMENT 'NULL = voucher platform (dari admin)',
    code             VARCHAR(30)   NOT NULL UNIQUE,
    description      VARCHAR(255)  NULL,
    discount_type    ENUM('percentage','fixed') NOT NULL DEFAULT 'percentage',
    discount_value   INT UNSIGNED  NOT NULL COMMENT 'Nilai diskon (% atau IDR)',
    min_order        INT UNSIGNED  NOT NULL DEFAULT 0,
    max_discount     INT UNSIGNED  NULL     COMMENT 'Maksimum diskon IDR (khusus tipe percentage)',
    quota            INT UNSIGNED  NULL     COMMENT 'NULL = tidak terbatas',
    used_count       INT UNSIGNED  NOT NULL DEFAULT 0,
    valid_from       TIMESTAMP     NOT NULL,
    valid_until      TIMESTAMP     NOT NULL,
    is_active        TINYINT(1)    NOT NULL DEFAULT 1,
    created_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_vouchers_code       (code),
    INDEX idx_vouchers_restaurant (restaurant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABEL 14: reviews
-- Ulasan dari pembeli untuk makanan setelah order selesai
-- ============================================================
CREATE TABLE reviews (
    id            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    user_id       INT UNSIGNED  NOT NULL,
    food_id       INT UNSIGNED  NOT NULL,
    order_id      INT UNSIGNED  NOT NULL,
    order_item_id INT UNSIGNED  NOT NULL,
    rating        TINYINT       NOT NULL COMMENT '1-5 bintang',
    comment       TEXT          NULL,
    image         VARCHAR(255)  NULL,
    is_visible    TINYINT(1)    NOT NULL DEFAULT 1,
    created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_reviews_food  (food_id),
    INDEX idx_reviews_user  (user_id),
    INDEX idx_reviews_order (order_id),
    CONSTRAINT fk_reviews_user       FOREIGN KEY (user_id)       REFERENCES users (id),
    CONSTRAINT fk_reviews_food       FOREIGN KEY (food_id)       REFERENCES foods (id),
    CONSTRAINT fk_reviews_order      FOREIGN KEY (order_id)      REFERENCES orders (id),
    CONSTRAINT fk_reviews_order_item FOREIGN KEY (order_item_id) REFERENCES order_items (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- TABEL 15: notifications
-- Notifikasi untuk semua pengguna (pesanan, promo, sistem)
-- ============================================================
CREATE TABLE notifications (
    id         INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    user_id    INT UNSIGNED  NOT NULL,
    title      VARCHAR(150)  NOT NULL,
    body       TEXT          NOT NULL,
    type       VARCHAR(50)   NOT NULL DEFAULT 'info'
                             COMMENT 'order_update, promo, system, dll',
    reference_id   INT UNSIGNED NULL COMMENT 'ID terkait (order_id, dll)',
    reference_type VARCHAR(50)  NULL COMMENT 'order, food, restaurant, dll',
    is_read    TINYINT(1)    NOT NULL DEFAULT 0,
    read_at    TIMESTAMP     NULL,
    created_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_notif_user   (user_id),
    INDEX idx_notif_read   (is_read),
    CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
