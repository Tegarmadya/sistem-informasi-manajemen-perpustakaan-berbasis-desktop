# Sistem Informasi Manajemen Perpustakaan Berbasis Desktop

Aplikasi desktop berbasis **Python + Eel + HTML/CSS/JavaScript + MySQL** untuk mengelola koleksi buku, data anggota mahasiswa, pendaftaran akun baru, transaksi peminjaman/pengembalian, perhitungan denda keterlambatan, serta portal mandiri mahasiswa. Aplikasi ini dibuat sebagai proyek mata kuliah **E-Application**, Program Studi **D3 Teknologi Informasi**, Fakultas Vokasi, **Universitas Sumatera Utara**.

---

## 1. Fitur Utama

- **Dashboard & Visualisasi Data (Admin):** Ringkasan statistik (total buku, anggota, sedang dipinjam, terlambat, total denda) serta 3 grafik interaktif offline menggunakan **Chart.js** (peminjaman per bulan, 5 buku terpopuler, komposisi kategori).
- **Manajemen Buku & Anggota (CRUD):** Tambah, ubah, hapus, dan pencarian data buku serta anggota mahasiswa; combobox kategori buku (pilih kategori yang sudah ada atau buat baru dengan normalisasi teks & pencocokan *case-insensitive*).
- **Upload & Validasi Gambar:** Unggah sampul buku dan foto profil anggota dengan validasi *magic bytes* (JPG/PNG) dan ukuran maksimal 2 MB.
- **Impor & Ekspor CSV:** Ekspor riwayat peminjaman ke CSV dan impor massal data buku dari CSV (`pandas`).
- **Autentikasi 2 Peran & Keamanan:** Login **Admin** dan **Mahasiswa** menggunakan hashing password **PBKDF2-HMAC-SHA256** dengan *salt* acak, fitur ganti password, dan reset password mahasiswa oleh admin.
- **Pendaftaran Mahasiswa Pending & Verifikasi:** Mahasiswa baru dapat mendaftar dari halaman login (pengecekan unik NIM, email, dan nomor HP); akun berstatus *pending* hingga disetujui atau ditolak oleh admin.
- **Portal Mahasiswa:** Halaman **Beranda** (status denda, banner peringatan merah bila ada tunggakan/telat, progress bar kuota pinjaman), **Katalog Buku** (grid responsif, filter kategori, sembunyikan stok habis), **Pinjaman Saya**, dan **Profil Saya** (ganti foto profil & ganti password).
- **Transaksi Peminjaman & Denda:** Pencatatan pinjam/kembali, pemblokiran peminjaman baru saat ada hutang atau keterlambatan, serta penandaan pelunasan denda (`denda_lunas`).
- **Build Executable (`.exe`):** Skrip `bangun_exe.bat` untuk mengemas aplikasi menjadi satu file Windows `.exe` offline menggunakan PyInstaller.

---

## 2. Teknologi & Dependensi

Berdasarkan [requirements.txt](requirements.txt) dan aset lokal di [web/lib/](web/lib):

| Komponen | Teknologi / Paket |
|---|---|
| Bahasa & Runtime | Python 3.11 |
| Jembatan Desktop Web-UI | `eel` |
| Driver Database | `mysql-connector-python` (mode `use_pure=True`) |
| Olah Data CSV | `pandas` |
| Database Server | MySQL / MariaDB (XAMPP) |
| Antarmuka & Animasi | HTML5, CSS3 Responsif Fluid, JavaScript klasik, `chart.umd.min.js`, `anime.min.js` |
| Packaging `.exe` | PyInstaller (`--onefile --noconsole`) |

---

## 3. Aturan Bisnis

Nilai konstanta berikut didefinisikan pada [backend/konfigurasi.py](backend/konfigurasi.py):

- **Lama Peminjaman (`LAMA_PINJAM_HARI`):** `7` hari sejak tanggal pinjam.
- **Denda Keterlambatan (`DENDA_PER_HARI`):** `Rp 1.000` per hari keterlambatan.
- **Batas Maksimal Pinjaman Aktif (`MAKS_PINJAM_AKTIF`):** `3` buku bersamaan per mahasiswa.
- **Password Awal Anggota (`PASSWORD_AWAL`):** `"123456"` (untuk akun baru yang dibuat admin atau direset admin).
- **Syarat Peminjaman Baru:** Ditolak apabila mahasiswa memiliki denda berjalan/belum dibayar, memiliki buku yang sedang terlambat, jumlah pinjaman aktif mencapai `3`, atau stok buku `<= 0`.

---

## 4. Struktur Folder

```text
ProjectAkhir_E-App/
├── main.py                  # Inisialisasi Eel, impor modul backend, startup DB, & eel.start
├── bangun_exe.bat           # Skrip build PyInstaller (--clean --noconsole --onefile)
├── buat_sql.py              # Skrip generator dump SQL dari database db_perpustakaan
├── perpustakaan.sql         # Dump struktur & data awal database MySQL
├── requirements.txt         # Daftar dependensi Python
├── backend/
│   ├── __init__.py          # Penanda paket backend
│   ├── konfigurasi.py       # Konstanta aturan bisnis & path UPLOAD_FOLDER
│   ├── basis_data.py        # Koneksi MySQL (use_pure=True) & fungsi siapkan_* startup
│   ├── keamanan.py          # Variabel sesi memori, buat_hash, cek_hash, cek_role
│   ├── autentikasi.py       # login, logout, cek_sesi, ganti_password, ubah_profil_saya
│   ├── pendaftaran.py       # register_mahasiswa (pending), daftar & verifikasi admin
│   ├── anggota.py           # CRUD anggota & reset_password_mahasiswa
│   ├── buku.py              # CRUD buku, katalog mahasiswa, normalisasi & daftar kategori
│   ├── peminjaman.py        # hitung_hutang, pinjam_buku, kembalikan_buku, bayar_denda
│   ├── portal_mahasiswa.py  # get_ringkasan_saya & get_pinjaman_saya
│   ├── dashboard.py         # Statistik & data grafik dashboard admin
│   ├── gambar.py            # Validasi magic bytes, simpan & baca cover/foto profil
│   └── laporan_csv.py       # Ekspor CSV peminjaman & impor CSV buku
├── web/
│   ├── index.html           # Cangkang utama & sprite ikon SVG
│   ├── halaman/             # 15 potongan markup halaman & modal (login, sidebar, admin-*, mhs-*, modal-*)
│   ├── css/                 # 6 file CSS modular (dasar, tata-letak, komponen, login, mahasiswa, responsif)
│   ├── js/                  # 12 file JS modular (pemuat sinkron, inti, fitur, mulai)
│   └── lib/                 # Library lokal offline (chart.umd.min.js, anime.min.js)
└── uploads/                 # Penyimpanan lokal cover buku & foto profil (.gitkeep)
```

---

## 5. Arsitektur & Alur Sistem

### A. Arsitektur Aplikasi

```mermaid
flowchart LR
    UI["Browser UI (HTML + CSS + JS)"] <-->|"Eel (@eel.expose)"| PY["Modul Python (main.py & backend/*)"]
    PY <-->|"mysql-connector (use_pure=True)"| DB[("MySQL: db_perpustakaan")]
    PY <-->|"Baca / Tulis Gambar"| UP["Folder uploads / AppData"]
```

### B. Alur Login & Pembagian Role

```mermaid
flowchart TD
    A(["Mulai"]) --> B["Input Username & Password"]
    B --> C{"Cek Akun di Tabel users"}
    C -->|"Tidak Ditemukan"| D{"Cek di registrasi_pending"}
    D -->|"Ada"| E["Tolak: Menunggu Verifikasi Admin"]
    D -->|"Tidak Ada"| F["Tolak: Akun Tidak Terdaftar"]
    C -->|"Ditemukan"| G{"Verifikasi PBKDF2 Hash"}
    G -->|"Salah"| H["Tolak: Password Salah"]
    G -->|"Cocok"| I{"Periksa Role"}
    I -->|"admin"| J["Masuk Dashboard Admin"]
    I -->|"mahasiswa"| K["Masuk Beranda Mahasiswa"]
```

### C. Alur Peminjaman, Pengembalian, & Denda

```mermaid
flowchart TD
    A(["Admin Pilih Anggota & Buku"]) --> B{"Cek Hutang Denda & Telat"}
    B -->|"Ada Tunggakan / Telat"| C["Tolak Peminjaman"]
    B -->|"Aman"| D{"Pinjaman Aktif < 3?"}
    D -->|"Tidak"| E["Tolak: Kuota Penuh"]
    D -->|"Ya"| F{"Stok Buku > 0?"}
    F -->|"Tidak"| G["Tolak: Stok Habis"]
    F -->|"Ya"| H["Kurangi Stok & Catat Peminjaman (+7 Hari)"]
    H --> I["Admin Klik Kembalikan"]
    I --> J{"Lewat Jatuh Tempo?"}
    J -->|"Tidak"| K["denda = 0, denda_lunas = 1"]
    J -->|"Ya"| L["denda = Hari Telat x Rp 1.000, denda_lunas = 0"]
    K --> M["Tambah Stok & Status Dikembalikan"]
    L --> M
```

### D. Alur Registrasi Pending & Verifikasi Admin

```mermaid
flowchart LR
    A["Mahasiswa Daftar Akun Baru"] --> B["Cek Unik NIM, Email, No HP"]
    B --> C["Simpan ke registrasi_pending"]
    C --> D{"Verifikasi Admin"}
    D -->|"Setujui"| E["INSERT ke anggota + users & Hapus Pending"]
    D -->|"Tolak"| F["Hapus dari registrasi_pending"]
```

---

## 6. Cara Menjalankan (Windows)

### Prasyarat
- **Python 3.11**
- **XAMPP** (layanan MySQL berjalan pada `127.0.0.1:3306`, user `root` tanpa password)

### Langkah Instalasi & Menjalankan
1. Nyalakan modul **MySQL** (dan Apache bila ingin membuka phpMyAdmin) di **XAMPP Control Panel**.
2. Buka `http://localhost/phpmyadmin`, buat database baru bernama **`db_perpustakaan`**, lalu impor file `perpustakaan.sql`.
3. Buka terminal di folder proyek, buat dan aktifkan virtual environment, lalu instal dependensi:
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\activate
   pip install -r requirements.txt
   ```
4. Jalankan aplikasi:
   ```powershell
   python main.py
   ```

### Akun Default
- **Admin:** username `admin`, password awal `admin123` (otomatis dibuat oleh `siapkan_tabel_users()` bila belum ada).
- **Mahasiswa:** username NIM (`241712001` sampai `241712043`), password awal `123456`.

---

## 7. Build Executable (`.exe`)

Untuk membuat file executable Windows mandiri, jalankan:
```powershell
.\bangun_exe.bat
```
Skrip tersebut menjalankan `PyInstaller --clean --noconsole --onefile --add-data "web;web" main.py` dan menghasilkan `dist\main.exe`.

Catatan penting saat memakai `.exe`:
- Layanan **MySQL** di XAMPP tetap harus menyala.
- Saat dijalankan dari `.exe` (`sys.frozen`), gambar upload disimpan di `%APPDATA%\PerpustakaanApp\uploads` agar tidak hilang saat folder sementara PyInstaller dibersihkan.
- Setiap kali ada perubahan kode Python atau `web/`, file `.exe` harus dibangun ulang lewat `bangun_exe.bat`.

---

## 8. Pembagian Tugas Tim

| Nama | NIM | Peran |
|---|---|---|
| Tegar Madya Shafwan | 241712002 | Pembuatan project dari awal hingga final (perancangan, backend, frontend, integrasi, build exe) |
| Muhammad Ihsan Al-Munawar | 241712007 | Membantu bagian database |
| Dimas Surya Darma | 241712018 | Membantu bagian makalah project |

---

## 9. Keterbatasan & Kekurangan Sistem

1. **Belum Realtime Otomatis:** Status keterlambatan dan denda berjalan dihitung dari tanggal server MySQL (`CURDATE()`) saat data diminta; tampilan tidak melakukan *refresh* atau *polling* otomatis sehingga angka hari/denda di layar yang sedang terbuka tidak berubah sampai halaman dimuat ulang. Tidak ada penjadwal atau notifikasi latar belakang, sehingga perhitungan waktu belum mengikuti waktu nyata secara otomatis seperti sistem produksi.
2. **Simulasi Hanya Berjalan Lokal:** Koneksi database menggunakan XAMPP/MySQL di komputer yang sama (`127.0.0.1:3306`, user `root` tanpa password); aplikasi tidak dapat diakses lintas jaringan atau internet tanpa konfigurasi server database terpisah dan pengamanan tambahan.
3. **Sesi Tunggal di Memori & Kredensial Hardcoded:** Sesi pengguna aktif disimpan pada variabel global `sesi` di memori Python (`backend/keamanan.py`), sehingga tidak mendukung banyak pengguna bersamaan pada satu proses, dan konfigurasi koneksi database masih ditulis langsung di kode (`backend/basis_data.py`).

---

## 10. Screenshot

*Screenshot akan ditambahkan.*

---

Proyek tugas kuliah (E-Application).
