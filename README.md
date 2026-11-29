# Aplikasi Satgas PPKS UINSA

Panduan ini menjelaskan instalasi baru dan cara membuka aplikasi lokal. Frontend React/Vite menggunakan backend CodeIgniter 4 dan database MySQL/MariaDB.

## Persyaratan

- Windows dengan XAMPP atau instalasi PHP dan MySQL/MariaDB terpisah.
- PHP 8.2 atau lebih baru, ekstensi MySQLi dan mbstring aktif.
- Composer.
- Node.js yang didukung Vite 8 (Node.js 20.19+ atau 22.12+) dan npm.

## 1. Siapkan database

Untuk instalasi baru:

1. Jalankan MySQL dari XAMPP Control Panel.
2. Buka `http://localhost/phpmyadmin`.
3. Buat database bernama `db_ppks` dengan charset `utf8mb4`.
4. Pilih database tersebut, buka **Import**, lalu impor file `db_ppks.sql` dari folder utama proyek.

Jangan impor dump ke database yang sudah berisi laporan atau data yang ingin dipertahankan. Dump menyediakan struktur dan data master, bukan akun petugas.

## 2. Konfigurasikan dan jalankan backend

Buka terminal PowerShell di folder utama proyek, lalu jalankan:

```powershell
Set-Location .\backend-ppks
composer install
```

Buat `backend-ppks\.env` (jangan commit file ini) dengan konfigurasi lokal berikut:

```ini
CI_ENVIRONMENT = development
database.default.hostname = localhost
database.default.database = db_ppks
database.default.username = root
database.default.password =
database.default.DBDriver = MySQLi
database.default.port = 3306
encryption.key = GANTI_DENGAN_KUNCI_64_HEX
```

Buat kunci enkripsi dengan perintah berikut, lalu ganti nilai `encryption.key` dengan hasil 64 karakter:

```powershell
php -r "echo bin2hex(random_bytes(32)), PHP_EOL;"
```

Kredensial `root` tanpa password hanya untuk MySQL lokal yang terisolasi. Jangan gunakan konfigurasi tersebut di server produksi. Simpan `encryption.key` dengan aman; kehilangan atau menggantinya tanpa migrasi dapat membuat kontak laporan lama tidak terbaca.

Untuk database baru yang belum memiliki admin, tambahkan sementara variabel `BOOTSTRAP_ADMIN_NAME`, `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_USERNAME`, dan `BOOTSTRAP_ADMIN_PASSWORD` ke `.env`, lalu buat admin:

```powershell
php spark admin:bootstrap
```

Gunakan password unik minimal 12 karakter. Setelah admin berhasil dibuat dan login teruji, hapus seluruh variabel `BOOTSTRAP_ADMIN_*` dari `.env`. Jangan jalankan bootstrap bila database sudah memiliki akun admin.

Jalankan backend di terminal pertama:

```powershell
php spark serve --host 127.0.0.1 --port 8080
```

Uji API dari terminal lain:

```powershell
Invoke-RestMethod http://localhost:8080/api/v1/master/form-options
```

Respons yang berhasil berisi `status: success`.

## 3. Pasang dan jalankan frontend

Buka terminal kedua di folder utama proyek:

```powershell
npm ci
npm run dev -- --host 127.0.0.1 --port 8443
```

Buka aplikasi di **http://localhost:8443**. Frontend memakai API lokal `http://localhost:8080/api/v1` secara default; tidak perlu mengubah `VITE_API_BASE_URL` untuk menjalankan aplikasi lokal.

## 4. Akun petugas

Akun berikut telah dibuat di database lokal saat ini:

| Nama | Username | Email | Jenis kelamin | Role dan unit kerja |
|---|---|---|---|---|
| Budi | `budi` | `budi@gmail.com` | Laki-laki | Admin — Satgas PPKS UINSA |
| Yanti | `yanti` | `yanti@gmail.com` | Perempuan | Pendamping hukum — Unit Bantuan Hukum PPKS |
| Ahmad | `ahmad` | `ahmad@gmail.com` | Laki-laki | Pendamping psikolog — Unit Layanan Konseling PPKS |

Password tidak dicantumkan di README atau repository. Gunakan password yang telah dibagikan langsung kepada pemilik akun. Untuk instalasi database baru, akun-akun ini tidak otomatis dibuat oleh `db_ppks.sql`: bootstrap admin terlebih dahulu, kemudian buat akun pendamping melalui dashboard admin **Kelola Pengguna**, dengan bidang `hukum` untuk Unit Bantuan Hukum dan `psikolog` untuk Unit Layanan Konseling. Password baru minimal 12 karakter.

Masuk dari halaman aplikasi menggunakan username atau email. Admin mendapatkan dashboard admin; akun pendamping diarahkan ke dashboard sesuai bidangnya. Jika lupa password, admin dapat memilih **Kelola Pengguna → Atur password**. Nilai `password_hash` di database bukan password login.

## Catatan keamanan dan konfigurasi lanjutan

- `.env` menyimpan konfigurasi lokal dan tidak boleh dimasukkan ke repository.
- Untuk produksi, gunakan HTTPS, akun database khusus dengan password, dan atur `CORS_ALLOWED_ORIGINS` ke origin frontend yang tepat.
- Laporan tetap tersimpan dan terlihat oleh admin bila SMTP belum diatur; notifikasi email menunggu konfigurasi SMTP.
- Panduan SMTP, rotasi kunci enkripsi, dan konfigurasi backend lanjutan tersedia di [`backend-ppks/README.md`](./backend-ppks/README.md).
