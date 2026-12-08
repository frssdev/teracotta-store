# Terracotta Store

Terracotta Store adalah website **simulasi top up game** dengan tema Minecraft Terracotta. Proyek ini dibuat untuk belajar HTML, CSS, JavaScript, PHP, dan MySQL.

> **Penting:** ini bukan layanan top up sungguhan. QR yang dibuat adalah QR palsu, tidak dapat digunakan untuk pembayaran, dan semua transaksi yang dicatat berstatus simulasi.

## Menjalankan dengan Laragon

1. Jalankan Apache dan MySQL dari Laragon.
2. Impor `database.sql` melalui phpMyAdmin.
3. Buka `http://localhost/terracotta-store/admin/setup.php` dan buat akun admin. Setup hanya dapat digunakan sebelum akun admin pertama dibuat.
4. Buka `http://localhost/terracotta-store/` untuk simulasi atau `http://localhost/terracotta-store/admin/` untuk melihat transaksi.

Koneksi database lokal menggunakan MySQL Laragon: host `127.0.0.1`, database `terracotta_store`, user `root`, tanpa password. Jika konfigurasi berbeda, atur environment variable `TERRACOTTA_DB_HOST`, `TERRACOTTA_DB_NAME`, `TERRACOTTA_DB_USER`, dan `TERRACOTTA_DB_PASSWORD`. Jangan buka website dengan `file://`; PHP harus dijalankan melalui Apache.

## Struktur File

```text
terracotta-store/
├── admin/              # Setup admin, login, daftar pesanan, logout
├── api/                # Endpoint penyimpanan pesanan simulasi
├── assets/             # Aset lokal
├── css/
│   ├── admin.css       # Tampilan halaman admin
│   └── style.css       # Tampilan toko
├── database.sql        # Skema MySQL akun admin dan pesanan
├── includes/           # Koneksi database dan autentikasi
├── js/
│   ├── app.js          # Interaksi dan alur pesanan
│   ├── data.js         # Game dan harga
│   ├── qris.js         # QR simulasi dan timer
│   └── security.js     # Validasi dan riwayat lokal
├── index.html
└── README.md
```

## Fitur

- Pemilihan Minecraft, Mobile Legends, Free Fire, dan Genshin Impact.
- Alur top up empat langkah dengan validasi nama, User ID, dan Server ID.
- Harga paket diverifikasi kembali di backend sebelum disimpan.
- QRIS palsu dan simulasi pembayaran; pesanan hanya dicatat setelah tombol simulasi berhasil ditekan.
- Riwayat pribadi di localStorage dan arsip transaksi simulasi di MySQL.
- Login admin dengan password hash, sesi, dan token CSRF; daftar pesanan ditampilkan 50 per halaman.

## Data dan Keamanan

Database menyimpan nama, game, ID pemain, Server ID bila diperlukan, nominal, jumlah simulasi, status, dan waktu pesanan. Data ini hanya untuk pembelajaran lokal; jangan masukkan password, PIN, data pembayaran, atau data pelanggan nyata. Password admin di-hash, query menggunakan prepared statements, dan harga ditentukan ulang oleh backend.

Untuk layanan sungguhan, proyek ini perlu dirancang ulang: gunakan HTTPS, akun database khusus, kebijakan privasi dan perlindungan data, validasi backend, serta payment gateway resmi. Jangan gunakan simulasi QR ini untuk transaksi asli.
