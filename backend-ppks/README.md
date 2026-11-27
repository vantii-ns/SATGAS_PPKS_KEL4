cara menjalankan project backend nya
 1. kalian membuat file .env
 2.  menginstall composer berikut perintahnya: composer install
 3. masukan kodingan berikut agar dapat terhubung dengan database:

 CI_ENVIRONMENT = development

database.default.hostname = localhost
database.default.database = ppks
database.default.username = root
database.default.password = 
database.default.DBDriver = MySQLi
database.default.port = 3306

4. lalu cara menjalankannya adalah: php spark serve
5. cara melakukan pengetesan apakah backend sudah terhubung dengan database.
jalankan perintah berikut di postman
GET http://localhost:8080/api/v1/master/form-options
lalu kalian ada di bagian params, lalu send hasil harus 

    "status": "success",
    "message": "Data opsi formulir berhasil dimuat.",
    "data": {menampilkan datanya} dan lain lain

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