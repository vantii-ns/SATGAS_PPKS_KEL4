## Panduan aplikasi lengkap

Untuk setup dari database kosong sampai menjalankan frontend dan backend, ikuti [README utama proyek](../README.md).

## Menjalankan backend

1. Buat file `.env` di folder `backend-ppks` (file ini diabaikan Git).
2. Jalankan `composer install`.
3. Isi koneksi lokal pada `.env`:

```ini
CI_ENVIRONMENT = development
database.default.hostname = localhost
database.default.database = db_ppks
database.default.username = root
database.default.password =
database.default.DBDriver = MySQLi
database.default.port = 3306
```

Kredensial `root` tanpa kata sandi hanya untuk MySQL lokal yang terisolasi. Untuk produksi, gunakan akun database khusus dengan kata sandi; konfigurasi produksi akan menolak akun `root`, kata sandi kosong, dan menonaktifkan debug SQL.

Buat kunci enkripsi baru dengan `php -r "echo bin2hex(random_bytes(32)), PHP_EOL;"`, lalu simpan hasil 64 karakter tersebut sebagai `encryption.key` di `.env`. Kunci ini diperlukan untuk menyimpan dan membaca kontak pelapor; jangan commit atau menggantinya tanpa migrasi data.

4. Jalankan `php spark serve`.
5. Uji koneksi dengan `GET http://localhost:8080/api/v1/master/form-options`. Respons yang berhasil berisi `status: success` dan data opsi formulir.

## Konfigurasi frontend dan CORS

Frontend memakai `http://localhost:8080/api/v1` secara default. Untuk build di lingkungan lain, atur `VITE_API_BASE_URL` sebelum menjalankan `npm run build`, misalnya `https://api.domain-kampus.ac.id/api/v1`.

Jika frontend dan API berada pada origin berbeda, atur `CORS_ALLOWED_ORIGINS` di `.env` backend dengan origin frontend yang tepat, misalnya `https://ppks.domain-kampus.ac.id`. Beberapa origin dapat dipisahkan dengan koma; gunakan skema dan host tanpa path, dan jangan gunakan wildcard. Development tetap mengizinkan origin localhost; production menolak cross-origin sampai daftar origin eksplisit diberikan. Jika frontend dan API satu origin, CORS tidak diperlukan.

## Bootstrap admin pertama

Bootstrap hanya berjalan melalui CLI dan ditolak jika sudah ada akun admin, termasuk akun nonaktif. Isi sementara variabel berikut di `.env`, lalu jalankan `php spark admin:bootstrap`:

```ini
BOOTSTRAP_ADMIN_NAME = Nama Admin
BOOTSTRAP_ADMIN_EMAIL = admin@domain-kampus.ac.id
BOOTSTRAP_ADMIN_USERNAME = username-admin
BOOTSTRAP_ADMIN_PASSWORD = kata-sandi-minimal-12-karakter
```

Pilih kata sandi unik dengan minimal 12 karakter. Setelah admin berhasil dibuat dan aksesnya dikonfirmasi, hapus seluruh variabel `BOOTSTRAP_ADMIN_*` dari `.env`. Jangan masukkan kredensial ke SQL dump atau repositori.

Admin dapat membuat akun petugas atau mengatur ulang kata sandi melalui menu **Kelola Pengguna**. Kata sandi baru minimal 12 karakter dan harus dibagikan kepada petugas melalui kanal aman. Nilai `password_hash` di database adalah hash satu arah, bukan kata sandi yang bisa digunakan untuk login.

## Rotasi kunci data pelapor

Jika database sudah berisi laporan terenkripsi, buat backup database dan hentikan backend sebelum mengganti `encryption.key`. Isi sementara `ENCRYPTION_LEGACY_KEY` dengan kunci lama, atur `encryption.key` ke kunci baru 64 karakter, lalu jalankan `php spark encryption:rotate-report-fields`. Perintah memvalidasi dan membaca ulang seluruh kontak di dalam transaksi; jika validasi gagal, perubahan dibatalkan. Setelah migrasi berhasil, hapus `ENCRYPTION_LEGACY_KEY` dari `.env` dan mulai ulang backend.

## Notifikasi email admin

Notifikasi laporan baru dikirim ke alamat email akun petugas aktif dengan role `admin`. Atur SMTP di file `.env` backend menggunakan properti berikut:

```ini
email.protocol = smtp
email.fromEmail = alamat-pengirim@domain-kampus.ac.id
email.fromName = "Notifikasi Satgas PPKS"
email.SMTPHost = smtp.domain-kampus.ac.id
email.SMTPPort = 587
email.SMTPCrypto = tls
email.SMTPUser = akun-smtp
email.SMTPPass = kata-sandi-atau-app-password
email.SMTPTimeout = 10
```

Ganti seluruh nilai contoh dengan konfigurasi dari penyedia email. Jangan commit `.env` atau membagikan kata sandi SMTP. Tanpa SMTP, laporan tetap tersimpan dan terlihat di dashboard admin; status notifikasi dicatat sebagai `Menunggu`, bukan dianggap terkirim.

Untuk Gmail, gunakan `smtp.gmail.com`, port `587`, dan `tls`. Isi `email.fromEmail` serta `email.SMTPUser` dengan alamat Gmail pengirim yang sama, lalu gunakan Google App Password pada `email.SMTPPass`—jangan gunakan kata sandi utama akun. App Password memerlukan Verifikasi 2 Langkah dan mungkin tidak tersedia untuk akun yang dikelola organisasi.

STRUKTUR FOLDER BACKEND
backend-ppks/app/
├── Config/
│   ├── Cors.php                  # Mengizinkan akses API dari frontend React (localhost:8443/5173)
│   └── Routes.php                # Daftar seluruh endpoint API (/api/...)
├── Filters/
│   ├── AuthFilter.php            # Validasi token JWT untuk rute internal (Admin & Pendamping)
│   └── RoleFilter.php            # Pembatasan hak akses (admin vs pendamping psikolog/hukum)
├── Models/
│   ├── LaporanModel.php          # Tabel: laporan (enkripsi kontak, generate nomor tiket)
│   ├── TerlaporModel.php         # Tabel: terlapor
│   ├── LampiranBuktiModel.php    # Tabel: lampiran_bukti
│   ├── PetugasModel.php          # Tabel: petugas
│   ├── ProfilPendampingModel.php # Tabel: profil_pendamping
│   ├── VerifikasiModel.php       # Tabel: verifikasi_laporan
│   ├── RiwayatStatusModel.php    # Tabel: riwayat_status_laporan
│   ├── DistribusiModel.php       # Tabel: distribusi_rujukan
│   ├── PendampinganModel.php     # Tabel: pendampingan
│   ├── CatatanSesiModel.php      # Tabel: catatan_pendampingan
│   ├── RuangChatModel.php        # Tabel: ruang_chat
│   ├── PesanChatModel.php        # Tabel: pesan_chat_privat
│   ├── HasilPenangananModel.php  # Tabel: hasil_penanganan
│   ├── AuditAktivitasModel.php   # Tabel: audit_aktivitas
│   ├── EksporReportModel.php     # Tabel: ekspor_report
│   ├── NotifikasiModel.php       # Tabel: riwayat_notifikasi
│   ├── MasterKejadianModel.php   # Tabel: master_jenis_kejadian
│   ├── MasterLokasiModel.php     # Tabel: master_lokasi_kampus
│   ├── ArtikelPanduanModel.php   # Tabel: artikel_panduan
│   └── FaqBantuanModel.php       # Tabel: faq_bantuan
└── Controllers/
    └── Api/
        ├── AuthController.php          # UC-05: Login internal & pemulihan kata sandi
        ├── PublikController.php        # UC-01: Data master jenis kejadian, lokasi, artikel, FAQ
        ├── LaporanController.php       # UC-02, UC-03, UC-06: Buat laporan, lacak tiket, kelola laporan
        ├── VerifikasiController.php    # UC-07, UC-08, UC-09, UC-11: Verifikasi, rujukan, status, hasil
        ├── PendampinganController.php  # UC-10, UC-16, UC-17, UC-18: Kasus saya, sesi, catatan rahasia
        ├── ChatController.php          # UC-04: Ruang chat & pesan privat (terpisah admin vs pendamping)
        ├── PenggunaController.php      # UC-12: Kelola akun petugas & hak akses (khusus Admin)
        └── StatistikController.php     # UC-13, UC-14, UC-15: Dashboard, peta agregat, & ekspor report