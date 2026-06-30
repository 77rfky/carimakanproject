# CariMakan — Database

Folder ini berisi semua file SQL untuk database proyek CariMakan.

## File

| File | Keterangan |
|------|-----------|
| `schema.sql` | DDL (CREATE TABLE) — jalankan pertama kali |
| `seed_data.sql` | Data awal (roles, user demo, kategori, restoran) |

## Cara Pakai

```bash
# 1. Buat database & tabel
mysql -u root -p < database/schema.sql

# 2. Isi data awal
mysql -u root -p < database/seed_data.sql
```

Atau import langsung via **phpMyAdmin** di XAMPP.

---

## Struktur Tabel (15 Tabel)

```
carimakan_db
│
├── roles               # Role pengguna: admin, user, owner
├── users               # Akun login semua pengguna
├── user_profiles       # Profil tambahan pembeli (avatar, gender)
├── user_addresses      # Alamat pengiriman pembeli
│
├── restaurants         # Data toko/restoran (milik owner)
├── categories          # Kategori makanan (Nasi, Mie, dll)
├── foods               # Menu makanan per restoran
│
├── carts               # Keranjang belanja aktif (1 user = 1 cart)
├── cart_items          # Item dalam keranjang
│
├── orders              # Pesanan yang dibuat pembeli
├── order_items         # Detail item dalam pesanan
│
├── payments            # Transaksi pembayaran (via Midtrans)
│
├── vouchers            # Kode promo/diskon
│
├── reviews             # Ulasan & rating dari pembeli
└── notifications       # Notifikasi untuk semua pengguna
```

---

## Relasi Utama

```
roles ──< users >──< restaurants
                 >──< user_addresses
                 >──< orders >──< order_items
                              >── payments
                 └──< reviews
                 └──< notifications
restaurants >──< foods >──< cart_items >── carts
                        >──< order_items
```

---

## Akun Demo (Password: `password123`)

| Email | Role | Keterangan |
|-------|------|-----------|
| `admin@carimakan.id` | admin | Pengelola platform |
| `budi@example.com` | user | Pembeli contoh |
| `dewi@example.com` | user | Pembeli contoh |
| `siti@warungsiti.com` | owner | Pemilik Warung Bu Siti |
| `ahmad@baksomania.com` | owner | Pemilik Bakso Mania |

> **⚠️ Ganti semua password sebelum deploy ke produksi!**

---

## Role & Tampilan

| Role | Tampilan | URL | Tema |
|------|---------|-----|------|
| Pengunjung (belum login) | Halaman publik | `/` | 🟣 Violet |
| `user` (pembeli) | Beranda + cart + order | `/` | 🔵 Blue |
| `owner` (restauran) | Dashboard penjual | `/resto/*` | 🟢 Green |
| `admin` (pengelola) | Dashboard admin | `/admin/*` | 🔴 Crimson |
