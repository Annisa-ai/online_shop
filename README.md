# Annisa Cosmetics - Online Shop

## Deskripsi Project

Annisa Cosmetics adalah aplikasi online shop sederhana untuk brand kosmetik "Annisa" yang dibangun menggunakan Fullstack JavaScript dengan Tailwind CSS. Aplikasi ini mensimulasikan sistem e-commerce dengan fitur authentication, manajemen produk, keranjang belanja, checkout, dan riwayat pesanan.

## Fitur

### Fitur Wajib
1. **Authentication (Simulasi)**
   - Login & Register
   - Data user disimpan di LocalStorage
   - Validasi email unik dan password minimal 6 karakter

2. **Product Management**
   - Menampilkan list produk dari file JSON
   - Struktur data lengkap (id, name, category, price, image, rating, stock)

3. **Search & Filter**
   - Search produk berdasarkan nama
   - Filter berdasarkan kategori

4. **Cart (Keranjang)**
   - Tambah ke cart
   - Hapus dari cart
   - Update jumlah item
   - Total harga otomatis

5. **Checkout**
   - Form checkout (Nama, Alamat, No HP)
   - Simpan transaksi ke LocalStorage
   - Generate ID transaksi otomatis

6. **Order History**
   - Menampilkan riwayat pembelian user
   - Detail transaksi lengkap

7. **UI/UX (Tailwind)**
   - Responsive (mobile + desktop)
   - Layout: Navbar, Product grid, Cart page, Checkout page

8. **State Management**
   - LocalStorage untuk user session, cart, dan order

### Fitur Bonus
- Notifikasi toast custom

## Teknologi yang Digunakan

- HTML5
- JavaScript (ES6+)
- Tailwind CSS
- LocalStorage
- JSON (dummy data)

## Cara Menjalankan

1. Clone repository ini:
   ```bash
   git clone <repository-url>