-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 27 Nov 2026 pada 09.18
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_ppks`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `artikel_panduan`
--

CREATE TABLE `artikel_panduan` (
  `id_artikel` int(11) NOT NULL,
  `slug` varchar(180) NOT NULL,
  `judul` varchar(255) NOT NULL,
  `kategori_topik` enum('Kenali Kekerasan','Panduan Pelaporan','Hak Korban','Pencegahan') NOT NULL,
  `ringkasan` text NOT NULL,
  `konten_lengkap` longtext NOT NULL,
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `audit_aktivitas`
--

CREATE TABLE `audit_aktivitas` (
  `id_audit` int(11) NOT NULL,
  `id_petugas` int(11) DEFAULT NULL,
  `id_laporan` int(11) DEFAULT NULL,
  `jenis_aktivitas` varchar(50) NOT NULL,
  `target_tabel` varchar(64) DEFAULT NULL,
  `target_id` int(11) DEFAULT NULL,
  `keterangan` text NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `audit_aktivitas`
--

INSERT INTO `audit_aktivitas` (`id_audit`, `id_petugas`, `id_laporan`, `jenis_aktivitas`, `target_tabel`, `target_id`, `keterangan`, `ip_address`, `created_at`) VALUES
(1, 1, 1, 'verifikasi', 'laporan', 1, 'Memverifikasi kelengkapan laporan PPKS-261106-A7K2', NULL, '2026-11-27 08:16:17'),
(2, 1, 1, 'distribusi', 'distribusi_rujukan', 1, 'Menugaskan Dr. Nadia Putri (Psikolog)', NULL, '2026-11-27 08:16:17');

-- --------------------------------------------------------

--
-- Struktur dari tabel `catatan_pendampingan`
--

CREATE TABLE `catatan_pendampingan` (
  `id_catatan` int(11) NOT NULL,
  `id_pendampingan` int(11) NOT NULL,
  `id_penugasan` int(11) NOT NULL,
  `id_laporan` int(11) NOT NULL,
  `id_petugas` int(11) NOT NULL,
  `kategori_catatan` enum('Catatan Psikolog','Catatan Hukum','Dampingan Tambahan') NOT NULL,
  `tanggal_pendampingan` date NOT NULL,
  `resume_rahasia` text NOT NULL,
  `hasil_progres` text DEFAULT NULL,
  `rencana_tindak_lanjut` text DEFAULT NULL,
  `jadwal_tindak_lanjut` datetime DEFAULT NULL,
  `akses_terbatas` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `distribusi_rujukan`
--

CREATE TABLE `distribusi_rujukan` (
  `id_penugasan` int(11) NOT NULL,
  `id_laporan` int(11) NOT NULL,
  `id_admin_pengirim` int(11) NOT NULL,
  `bidang_rujukan` enum('psikolog','hukum') NOT NULL,
  `unit_tujuan` varchar(120) DEFAULT NULL,
  `id_petugas_tujuan` int(11) NOT NULL,
  `instruksi_penugasan` text DEFAULT NULL,
  `status_penugasan` enum('ditugaskan','aktif','selesai','dibatalkan') NOT NULL DEFAULT 'ditugaskan',
  `tanggal_penugasan` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `distribusi_rujukan`
--

INSERT INTO `distribusi_rujukan` (`id_penugasan`, `id_laporan`, `id_admin_pengirim`, `bidang_rujukan`, `unit_tujuan`, `id_petugas_tujuan`, `instruksi_penugasan`, `status_penugasan`, `tanggal_penugasan`, `updated_at`) VALUES
(1, 1, 1, 'psikolog', 'Unit Layanan Konseling PPKS', 2, 'Utamakan konseling awal dan penyusunan rencana rasa aman berdasarkan persetujuan pelapor.', 'aktif', '2026-11-27 08:16:17', '2026-11-27 08:16:17');

-- --------------------------------------------------------

--
-- Struktur dari tabel `ekspor_report`
--

CREATE TABLE `ekspor_report` (
  `id_ekspor` int(11) NOT NULL,
  `id_admin` int(11) NOT NULL,
  `periode_mulai` date NOT NULL,
  `periode_selesai` date NOT NULL,
  `format_ekspor` enum('PDF','XLSX') NOT NULL DEFAULT 'PDF',
  `anonimisasi` tinyint(1) NOT NULL DEFAULT 1,
  `nama_file` varchar(200) NOT NULL,
  `total_data` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `faq_bantuan`
--

CREATE TABLE `faq_bantuan` (
  `id_faq` int(11) NOT NULL,
  `pertanyaan` varchar(255) NOT NULL,
  `jawaban` text NOT NULL,
  `urutan` int(11) NOT NULL DEFAULT 1,
  `is_active` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `faq_bantuan`
--

INSERT INTO `faq_bantuan` (`id_faq`, `pertanyaan`, `jawaban`, `urutan`, `is_active`) VALUES
(1, 'Apakah saya harus membuat akun untuk melapor?', 'Tidak. Pelapor dapat langsung membuat laporan melalui satu alur anonim & identitas terlindungi tanpa membuat akun.', 1, 1),
(2, 'Mengapa email dan nomor handphone wajib diisi?', 'Email wajib untuk pengiriman otomatis ID tiket laporan, sedangkan email dan nomor HP disimpan terenkripsi hanya untuk komunikasi tindak lanjut resmi oleh petugas berwenang.', 2, 1);

-- --------------------------------------------------------

--
-- Struktur dari tabel `hasil_penanganan`
--

CREATE TABLE `hasil_penanganan` (
  `id_hasil` int(11) NOT NULL,
  `id_laporan` int(11) NOT NULL,
  `id_admin` int(11) NOT NULL,
  `ringkasan_administratif` text NOT NULL,
  `rekomendasi_tindak_lanjut` text DEFAULT NULL,
  `status_keputusan` enum('Menunggu Keputusan Pimpinan','Selesai Administratif','Ditutup') NOT NULL DEFAULT 'Menunggu Keputusan Pimpinan',
  `tanggal_pencatatan` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `lampiran_bukti`
--

CREATE TABLE `lampiran_bukti` (
  `id_lampiran` int(11) NOT NULL,
  `id_laporan` int(11) NOT NULL,
  `nama_file_asli` varchar(255) NOT NULL,
  `file_path` varchar(255) NOT NULL,
  `tipe_mime` varchar(100) NOT NULL,
  `ukuran_bytes` bigint(20) NOT NULL DEFAULT 0,
  `status_unggah` enum('terunggah','gagal') NOT NULL DEFAULT 'terunggah',
  `uploaded_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `laporan`
--

CREATE TABLE `laporan` (
  `id_laporan` int(11) NOT NULL,
  `nomor_tiket` varchar(30) NOT NULL,
  `kode_verifikasi_akses` varchar(20) NOT NULL,
  `metode_pelaporan` enum('anonim_terlindungi') NOT NULL DEFAULT 'anonim_terlindungi',
  `peran_pelapor` enum('korban','saksi') NOT NULL,
  `jenis_kelamin` enum('perempuan','laki_laki','tidak_menyebutkan') NOT NULL DEFAULT 'tidak_menyebutkan',
  `nama_pelapor_terenkripsi` varbinary(255) DEFAULT NULL,
  `email_pelapor` varbinary(255) NOT NULL,
  `no_hp_pelapor` varbinary(255) NOT NULL,
  `id_jenis_kejadian` int(11) NOT NULL,
  `tanggal_kejadian` date NOT NULL,
  `perkiraan_waktu` varchar(100) DEFAULT NULL,
  `id_lokasi` int(11) DEFAULT NULL,
  `detail_lokasi_terbatas` varchar(255) DEFAULT NULL,
  `kronologi` text NOT NULL,
  `kebutuhan_pelapor` text DEFAULT NULL,
  `persetujuan_privasi` tinyint(1) NOT NULL DEFAULT 1,
  `status_laporan` enum('baru','terverifikasi','ditugaskan','dalam_pendampingan','selesai') NOT NULL DEFAULT 'baru',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `laporan`
--

INSERT INTO `laporan` (`id_laporan`, `nomor_tiket`, `kode_verifikasi_akses`, `metode_pelaporan`, `peran_pelapor`, `jenis_kelamin`, `nama_pelapor_terenkripsi`, `email_pelapor`, `no_hp_pelapor`, `id_jenis_kejadian`, `tanggal_kejadian`, `perkiraan_waktu`, `id_lokasi`, `detail_lokasi_terbatas`, `kronologi`, `kebutuhan_pelapor`, `persetujuan_privasi`, `status_laporan`, `created_at`, `updated_at`) VALUES
(1, 'PPKS-261106-A7K2', '849201', 'anonim_terlindungi', 'korban', 'perempuan', NULL, 0x70656c61706f722e61376b324073747564656e742e75696e73612e61632e6964, 0x303831323334353637383930, 1, '2026-11-05', 'Setelah perkuliahan sore', 1, 'Koridor Gedung C lantai 2', 'Setelah kegiatan perkuliahan di area Kampus Ahmad Yani, pelapor menerima ucapan bernuansa seksual yang tidak diinginkan secara berulang.', 'Rasa aman saat berkegiatan di kampus, konseling awal, penjelasan pilihan layanan.', 1, 'dalam_pendampingan', '2026-11-27 08:16:17', '2026-11-27 08:16:17');

-- --------------------------------------------------------

--
-- Struktur dari tabel `master_jenis_kejadian`
--

CREATE TABLE `master_jenis_kejadian` (
  `id_jenis_kejadian` int(11) NOT NULL,
  `kode_jenis` varchar(20) NOT NULL,
  `nama_jenis` varchar(255) NOT NULL,
  `deskripsi_singkat` text DEFAULT NULL,
  `dasar_hukum` varchar(100) DEFAULT 'PMA No. 73 Tahun 2022',
  `is_verified_resmi` tinyint(1) NOT NULL DEFAULT 1,
  `is_active` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `master_jenis_kejadian`
--

INSERT INTO `master_jenis_kejadian` (`id_jenis_kejadian`, `kode_jenis`, `nama_jenis`, `deskripsi_singkat`, `dasar_hukum`, `is_verified_resmi`, `is_active`) VALUES
(1, 'PMA-01', 'Ucapan bernuansa seksual', 'Menyampaikan ucapan yang mendiskriminasi atau melecehkan tampilan fisik, kondisi tubuh, dan/atau identitas gender korban', 'PMA No. 73 Tahun 2022', 1, 1),
(2, 'PMA-02', 'Pesan bernuansa seksual', 'Mengirimkan pesan, lelucon, gambar, foto, audio, dan/atau video bernuansa seksual kepada korban meskipun sudah dilarang', 'PMA No. 73 Tahun 2022', 1, 1),
(3, 'PMA-03', 'Perbuatan fisik tidak diinginkan', 'Menyentuh, mengusap, meraba, memegang, memeluk, mencium dan/atau menggosokkan bagian tubuhnya pada tubuh korban tanpa persetujuan', 'PMA No. 73 Tahun 2022', 1, 1);

-- --------------------------------------------------------

--
-- Struktur dari tabel `master_lokasi_kampus`
--

CREATE TABLE `master_lokasi_kampus` (
  `id_lokasi` int(11) NOT NULL,
  `kampus` enum('Ahmad Yani','Gunung Anyar') NOT NULL DEFAULT 'Ahmad Yani',
  `nama_area` varchar(150) NOT NULL,
  `kategori_zona` varchar(80) DEFAULT 'Area Akademik',
  `koordinat_agregat_lat` decimal(10,7) DEFAULT NULL,
  `koordinat_agregat_lng` decimal(10,7) DEFAULT NULL,
  `keterangan_zona` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `master_lokasi_kampus`
--

INSERT INTO `master_lokasi_kampus` (`id_lokasi`, `kampus`, `nama_area`, `kategori_zona`, `koordinat_agregat_lat`, `koordinat_agregat_lng`, `keterangan_zona`, `is_active`) VALUES
(1, 'Ahmad Yani', 'Area Akademik Fakultas Sains & Teknologi', 'Area akademik', -7.3221500, 112.7341200, 'Zona agregat tanpa identitas', 1),
(2, 'Ahmad Yani', 'Ruang Bersama & Perpustakaan', 'Ruang bersama', -7.3228900, 112.7335400, 'Zona agregat tanpa identitas', 1),
(3, 'Gunung Anyar', 'Area Akademik Gedung Perkuliahan', 'Area akademik', -7.3389100, 112.7854200, 'Zona agregat tanpa identitas', 1);

-- --------------------------------------------------------

--
-- Struktur dari tabel `pendampingan`
--

CREATE TABLE `pendampingan` (
  `id_pendampingan` int(11) NOT NULL,
  `id_penugasan` int(11) NOT NULL,
  `id_laporan` int(11) NOT NULL,
  `id_pendamping` int(11) NOT NULL,
  `bidang_layanan` enum('psikolog','hukum') NOT NULL,
  `jenis_sesi` varchar(100) NOT NULL,
  `status_sesi` enum('belum_dimulai','berlangsung','selesai') NOT NULL DEFAULT 'belum_dimulai',
  `persetujuan_sesi_at` datetime DEFAULT NULL,
  `mulai_at` datetime DEFAULT NULL,
  `selesai_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `pendampingan`
--

INSERT INTO `pendampingan` (`id_pendampingan`, `id_penugasan`, `id_laporan`, `id_pendamping`, `bidang_layanan`, `jenis_sesi`, `status_sesi`, `persetujuan_sesi_at`, `mulai_at`, `selesai_at`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 2, 'psikolog', 'Konseling awal', 'berlangsung', '2026-11-09 10:00:00', '2026-11-09 10:00:00', NULL, '2026-11-27 08:16:17', '2026-11-27 08:16:17');

-- --------------------------------------------------------

--
-- Struktur dari tabel `pesan_chat_privat`
--

CREATE TABLE `pesan_chat_privat` (
  `id_pesan` int(11) NOT NULL,
  `id_ruang` int(11) NOT NULL,
  `id_laporan` int(11) NOT NULL,
  `peran_pengirim` enum('pelapor','admin','pendamping') NOT NULL,
  `id_petugas_pengirim` int(11) DEFAULT NULL,
  `nama_tampilan_pengirim` varchar(100) NOT NULL,
  `isi_pesan` text NOT NULL,
  `lampiran_path` varchar(255) DEFAULT NULL,
  `status_pesan` enum('terkirim','gagal') NOT NULL DEFAULT 'terkirim',
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `pesan_chat_privat`
--

INSERT INTO `pesan_chat_privat` (`id_pesan`, `id_ruang`, `id_laporan`, `peran_pengirim`, `id_petugas_pengirim`, `nama_tampilan_pengirim`, `isi_pesan`, `lampiran_path`, `status_pesan`, `is_read`, `created_at`) VALUES
(1, 1, 1, 'admin', 1, 'Siti Rahma (Admin)', 'Terima kasih telah melapor. Laporan PPKS-261106-A7K2 telah terverifikasi dan kami teruskan ke pendamping konseling.', NULL, 'terkirim', 1, '2026-11-27 08:16:17'),
(2, 2, 1, 'pendamping', 2, 'Dr. Nadia Putri (Konseling)', 'Selamat pagi, saya Nadia, pendamping konseling Anda. Apakah saat ini Anda berada di tempat yang nyaman untuk berbincang?', NULL, 'terkirim', 1, '2026-11-27 08:16:17'),
(3, 2, 1, 'pelapor', NULL, 'Pelapor ID-A7K2', 'Saya berada di tempat yang cukup tenang. Saya masih khawatir ketika harus kembali beraktivitas di area yang sama.', NULL, 'terkirim', 0, '2026-11-27 08:16:17');

-- --------------------------------------------------------

--
-- Struktur dari tabel `petugas`
--

CREATE TABLE `petugas` (
  `id_petugas` int(11) NOT NULL,
  `nama_lengkap` varchar(150) NOT NULL,
  `jenis_kelamin` enum('perempuan','laki_laki','tidak_menyebutkan') NOT NULL DEFAULT 'tidak_menyebutkan',
  `email` varchar(150) NOT NULL,
  `username` varchar(80) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('admin','pendamping') NOT NULL DEFAULT 'pendamping',
  `unit_kerja` varchar(120) DEFAULT 'Satgas PPKS UINSA',
  `no_hp` varchar(30) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `petugas`
--

INSERT INTO `petugas` (`id_petugas`, `nama_lengkap`, `jenis_kelamin`, `email`, `username`, `password_hash`, `role`, `unit_kerja`, `no_hp`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Siti Rahma', 'perempuan', 'siti.rahma@uinsa.ac.id', 'siti_rahma', '$2y$10$demoHashAdminPPKS2026', 'admin', 'Sekretariat Satgas PPKS UINSA', '081200000001', 1, '2026-11-27 08:16:17', '2026-11-27 08:16:17'),
(2, 'Dr. Nadia Putri', 'perempuan', 'nadia.putri@uinsa.ac.id', 'nadia_putri', '$2y$10$demoHashPsikolog2026', 'pendamping', 'Unit Layanan Konseling PPKS', '081200000002', 1, '2026-11-27 08:16:17', '2026-11-27 08:16:17'),
(3, 'Ahmad Fauzi, S.H.', 'laki_laki', 'ahmad.fauzi@uinsa.ac.id', 'ahmad_fauzi', '$2y$10$demoHashHukum2026', 'pendamping', 'Unit Bantuan Hukum PPKS', '081200000003', 1, '2026-11-27 08:16:17', '2026-11-27 08:16:17'),
(4, 'Rina Amalia, M.Psi.', 'perempuan', 'rina.amalia@uinsa.ac.id', 'rina_amalia', '$2y$10$demoHashPsikolog2026', 'pendamping', 'Unit Layanan Konseling PPKS', '081200000004', 1, '2026-11-27 08:16:17', '2026-11-27 08:16:17'),
(5, 'Dewi Lestari, S.H.', 'perempuan', 'dewi.lestari@uinsa.ac.id', 'dewi_lestari', '$2y$10$demoHashHukum2026', 'pendamping', 'Unit Bantuan Hukum PPKS', '081200000005', 1, '2026-11-27 08:16:17', '2026-11-27 08:16:17');

-- --------------------------------------------------------

--
-- Struktur dari tabel `profil_pendamping`
--

CREATE TABLE `profil_pendamping` (
  `id_profil` int(11) NOT NULL,
  `id_petugas` int(11) NOT NULL,
  `bidang` enum('psikolog','hukum') NOT NULL,
  `gelar_spesialisasi` varchar(100) DEFAULT NULL,
  `keahlian` text DEFAULT NULL,
  `deskripsi_layanan` text DEFAULT NULL,
  `kuota_maksimal` int(11) NOT NULL DEFAULT 15,
  `is_tersedia` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `profil_pendamping`
--

INSERT INTO `profil_pendamping` (`id_profil`, `id_petugas`, `bidang`, `gelar_spesialisasi`, `keahlian`, `deskripsi_layanan`, `kuota_maksimal`, `is_tersedia`, `created_at`, `updated_at`) VALUES
(1, 2, 'psikolog', 'Psikolog Klinis', 'Asesmen awal, pemulihan trauma, rencana rasa aman', 'Pendampingan psikologis dan konseling empatik berbasis persetujuan pelapor.', 15, 1, '2026-11-27 08:16:17', '2026-11-27 08:16:17'),
(2, 3, 'hukum', 'Advokat & Konsultan Hukum', 'Konsultasi hak korban, prosedur hukum kampus & pidana', 'Penjelasan hak pelapor, pilihan jalur hukum, dan pendampingan prosedur.', 15, 1, '2026-11-27 08:16:17', '2026-11-27 08:16:17'),
(3, 4, 'psikolog', 'Psikolog Konseling', 'Dukungan emosional dan stabilisasi psikologis', 'Konseling awal dan penyusunan rencana rasa aman di lingkungan kampus.', 15, 1, '2026-11-27 08:16:17', '2026-11-27 08:16:17'),
(4, 5, 'hukum', 'Pendamping Hukum', 'Advokasi kebijakan kampus dan pendampingan pemeriksaan', 'Bantuan prosedur dan pemahaman hak hukum pelapor.', 15, 1, '2026-11-27 08:16:17', '2026-11-27 08:16:17');

-- --------------------------------------------------------

--
-- Struktur dari tabel `riwayat_notifikasi`
--

CREATE TABLE `riwayat_notifikasi` (
  `id_notifikasi` int(11) NOT NULL,
  `id_laporan` int(11) NOT NULL,
  `pemicu_event` enum('LAPORAN_DITERIMA','PERUBAHAN_STATUS','PENUGASAN_PENDAMPING','PESAN_BARU') NOT NULL,
  `kanal` enum('email','whatsapp') NOT NULL DEFAULT 'email',
  `tujuan_kontak` varchar(150) NOT NULL,
  `pesan_notifikasi` varchar(255) NOT NULL,
  `status_pengiriman` enum('Menunggu','Terkirim','Gagal') NOT NULL DEFAULT 'Menunggu',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `riwayat_notifikasi`
--

INSERT INTO `riwayat_notifikasi` (`id_notifikasi`, `id_laporan`, `pemicu_event`, `kanal`, `tujuan_kontak`, `pesan_notifikasi`, `status_pengiriman`, `created_at`) VALUES
(1, 1, 'LAPORAN_DITERIMA', 'email', 'pelapor.a7k2@student.uinsa.ac.id', 'Laporan Anda berhasil diterima dengan nomor tiket PPKS-261106-A7K2. Simpan nomor tiket ini untuk memantau perkembangan laporan.', 'Terkirim', '2026-11-27 08:16:17');

-- --------------------------------------------------------

--
-- Struktur dari tabel `riwayat_status_laporan`
--

CREATE TABLE `riwayat_status_laporan` (
  `id_riwayat` int(11) NOT NULL,
  `id_laporan` int(11) NOT NULL,
  `diubah_oleh` int(11) DEFAULT NULL,
  `status_sebelumnya` varchar(50) DEFAULT NULL,
  `status_baru` varchar(50) NOT NULL,
  `keterangan` text NOT NULL COMMENT 'Wajib diisi dan tampil di riwayat pelapor',
  `catatan_internal` text DEFAULT NULL COMMENT 'Hanya untuk internal Satgas',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `riwayat_status_laporan`
--

INSERT INTO `riwayat_status_laporan` (`id_riwayat`, `id_laporan`, `diubah_oleh`, `status_sebelumnya`, `status_baru`, `keterangan`, `catatan_internal`, `created_at`) VALUES
(1, 1, NULL, NULL, 'baru', 'Laporan diterima melalui Ruang Aman Kampus. ID tiket telah dikirimkan ke email pelapor.', 'Submit otomatis publik', '2026-11-27 08:16:17'),
(2, 1, 1, 'baru', 'terverifikasi', 'Kronologi dan bukti awal telah diverifikasi oleh Administrator Satgas.', 'Kelengkapan memenuhi syarat', '2026-11-27 08:16:17'),
(3, 1, 1, 'terverifikasi', 'ditugaskan', 'Laporan dirujuk kepada pendamping konseling Dr. Nadia Putri.', 'Prioritaskan rencana rasa aman', '2026-11-27 08:16:17'),
(4, 1, 2, 'ditugaskan', 'dalam_pendampingan', 'Sesi konseling awal telah dimulai bersama pendamping psikolog.', 'Sesi dimulai dari ruang pendampingan', '2026-11-27 08:16:17');

-- --------------------------------------------------------

--
-- Struktur dari tabel `ruang_chat`
--

CREATE TABLE `ruang_chat` (
  `id_ruang` int(11) NOT NULL,
  `id_laporan` int(11) NOT NULL,
  `id_penugasan` int(11) DEFAULT NULL,
  `jenis_ruang` enum('admin_pelapor','pendamping_psikolog','pendamping_hukum') NOT NULL,
  `status_ruang` enum('aktif','arsip') NOT NULL DEFAULT 'aktif',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `ruang_chat`
--

INSERT INTO `ruang_chat` (`id_ruang`, `id_laporan`, `id_penugasan`, `jenis_ruang`, `status_ruang`, `created_at`, `updated_at`) VALUES
(1, 1, NULL, 'admin_pelapor', 'aktif', '2026-11-27 08:16:17', '2026-11-27 08:16:17'),
(2, 1, 1, 'pendamping_psikolog', 'aktif', '2026-11-27 08:16:17', '2026-11-27 08:16:17');

-- --------------------------------------------------------

--
-- Struktur dari tabel `terlapor`
--

CREATE TABLE `terlapor` (
  `id_terlapor` int(11) NOT NULL,
  `id_laporan` int(11) NOT NULL,
  `kategori_terlapor` enum('mahasiswa','dosen','tendik','lainnya','tidak_diketahui') NOT NULL DEFAULT 'tidak_diketahui',
  `jenis_kelamin_terlapor` enum('perempuan','laki_laki','tidak_diketahui') NOT NULL DEFAULT 'tidak_diketahui',
  `identitas_diketahui` text NOT NULL,
  `deskripsi_tambahan` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `terlapor`
--

INSERT INTO `terlapor` (`id_terlapor`, `id_laporan`, `kategori_terlapor`, `jenis_kelamin_terlapor`, `identitas_diketahui`, `deskripsi_tambahan`, `created_at`, `updated_at`) VALUES
(1, 1, 'mahasiswa', 'laki_laki', 'Terlapor berada di lingkungan kampus (nama lengkap belum diketahui)', 'Sering terlihat di sekitar gedung perkuliahan area Kampus Ahmad Yani', '2026-11-27 08:16:17', '2026-11-27 08:16:17');

-- --------------------------------------------------------

--
-- Struktur dari tabel `verifikasi_laporan`
--

CREATE TABLE `verifikasi_laporan` (
  `id_verifikasi` int(11) NOT NULL,
  `id_laporan` int(11) NOT NULL,
  `id_admin` int(11) NOT NULL,
  `hasil_verifikasi` enum('Terverifikasi','Perlu Klarifikasi','Tidak Memenuhi Kriteria') NOT NULL,
  `catatan_verifikasi` text DEFAULT NULL,
  `waktu_verifikasi` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `artikel_panduan`
--
ALTER TABLE `artikel_panduan`
  ADD PRIMARY KEY (`id_artikel`),
  ADD UNIQUE KEY `uq_slug_artikel` (`slug`);

--
-- Indeks untuk tabel `audit_aktivitas`
--
ALTER TABLE `audit_aktivitas`
  ADD PRIMARY KEY (`id_audit`),
  ADD KEY `idx_audit_petugas` (`id_petugas`),
  ADD KEY `idx_audit_laporan` (`id_laporan`,`created_at`);

--
-- Indeks untuk tabel `catatan_pendampingan`
--
ALTER TABLE `catatan_pendampingan`
  ADD PRIMARY KEY (`id_catatan`),
  ADD KEY `fk_catatan_sesi` (`id_pendampingan`),
  ADD KEY `fk_catatan_penugasan` (`id_penugasan`),
  ADD KEY `fk_catatan_laporan` (`id_laporan`),
  ADD KEY `fk_catatan_petugas` (`id_petugas`);

--
-- Indeks untuk tabel `distribusi_rujukan`
--
ALTER TABLE `distribusi_rujukan`
  ADD PRIMARY KEY (`id_penugasan`),
  ADD UNIQUE KEY `uq_penugasan_laporan` (`id_penugasan`,`id_laporan`),
  ADD KEY `idx_rujukan_pendamping_status` (`id_petugas_tujuan`,`status_penugasan`),
  ADD KEY `fk_rujukan_laporan` (`id_laporan`),
  ADD KEY `fk_rujukan_admin` (`id_admin_pengirim`);

--
-- Indeks untuk tabel `ekspor_report`
--
ALTER TABLE `ekspor_report`
  ADD PRIMARY KEY (`id_ekspor`),
  ADD KEY `idx_ekspor_admin` (`id_admin`,`created_at`);

--
-- Indeks untuk tabel `faq_bantuan`
--
ALTER TABLE `faq_bantuan`
  ADD PRIMARY KEY (`id_faq`);

--
-- Indeks untuk tabel `hasil_penanganan`
--
ALTER TABLE `hasil_penanganan`
  ADD PRIMARY KEY (`id_hasil`),
  ADD UNIQUE KEY `uq_hasil_laporan` (`id_laporan`),
  ADD KEY `fk_hasil_admin` (`id_admin`);

--
-- Indeks untuk tabel `lampiran_bukti`
--
ALTER TABLE `lampiran_bukti`
  ADD PRIMARY KEY (`id_lampiran`),
  ADD KEY `fk_lampiran_laporan` (`id_laporan`);

--
-- Indeks untuk tabel `laporan`
--
ALTER TABLE `laporan`
  ADD PRIMARY KEY (`id_laporan`),
  ADD UNIQUE KEY `uq_nomor_tiket` (`nomor_tiket`),
  ADD KEY `idx_laporan_status_created` (`status_laporan`,`created_at`),
  ADD KEY `fk_laporan_jenis` (`id_jenis_kejadian`),
  ADD KEY `fk_laporan_lokasi` (`id_lokasi`);

--
-- Indeks untuk tabel `master_jenis_kejadian`
--
ALTER TABLE `master_jenis_kejadian`
  ADD PRIMARY KEY (`id_jenis_kejadian`),
  ADD UNIQUE KEY `uq_kode_jenis` (`kode_jenis`);

--
-- Indeks untuk tabel `master_lokasi_kampus`
--
ALTER TABLE `master_lokasi_kampus`
  ADD PRIMARY KEY (`id_lokasi`);

--
-- Indeks untuk tabel `pendampingan`
--
ALTER TABLE `pendampingan`
  ADD PRIMARY KEY (`id_pendampingan`),
  ADD KEY `idx_pendampingan_penugasan` (`id_penugasan`),
  ADD KEY `idx_pendampingan_laporan` (`id_laporan`),
  ADD KEY `idx_pendampingan_petugas` (`id_pendamping`);

--
-- Indeks untuk tabel `pesan_chat_privat`
--
ALTER TABLE `pesan_chat_privat`
  ADD PRIMARY KEY (`id_pesan`),
  ADD KEY `idx_pesan_ruang_created` (`id_ruang`,`created_at`),
  ADD KEY `fk_chat_laporan` (`id_laporan`),
  ADD KEY `fk_chat_petugas` (`id_petugas_pengirim`);

--
-- Indeks untuk tabel `petugas`
--
ALTER TABLE `petugas`
  ADD PRIMARY KEY (`id_petugas`),
  ADD UNIQUE KEY `uq_petugas_email` (`email`),
  ADD UNIQUE KEY `uq_petugas_username` (`username`);

--
-- Indeks untuk tabel `profil_pendamping`
--
ALTER TABLE `profil_pendamping`
  ADD PRIMARY KEY (`id_profil`),
  ADD UNIQUE KEY `uq_profil_petugas` (`id_petugas`),
  ADD KEY `idx_profil_bidang` (`bidang`);

--
-- Indeks untuk tabel `riwayat_notifikasi`
--
ALTER TABLE `riwayat_notifikasi`
  ADD PRIMARY KEY (`id_notifikasi`),
  ADD KEY `idx_notif_status_created` (`status_pengiriman`,`created_at`),
  ADD KEY `fk_notif_laporan` (`id_laporan`);

--
-- Indeks untuk tabel `riwayat_status_laporan`
--
ALTER TABLE `riwayat_status_laporan`
  ADD PRIMARY KEY (`id_riwayat`),
  ADD KEY `idx_riwayat_laporan_created` (`id_laporan`,`created_at`),
  ADD KEY `fk_riwayat_petugas` (`diubah_oleh`);

--
-- Indeks untuk tabel `ruang_chat`
--
ALTER TABLE `ruang_chat`
  ADD PRIMARY KEY (`id_ruang`),
  ADD KEY `idx_ruang_laporan_jenis` (`id_laporan`,`jenis_ruang`),
  ADD KEY `idx_ruang_penugasan` (`id_penugasan`,`id_laporan`);

--
-- Indeks untuk tabel `terlapor`
--
ALTER TABLE `terlapor`
  ADD PRIMARY KEY (`id_terlapor`),
  ADD KEY `idx_terlapor_laporan` (`id_laporan`);

--
-- Indeks untuk tabel `verifikasi_laporan`
--
ALTER TABLE `verifikasi_laporan`
  ADD PRIMARY KEY (`id_verifikasi`),
  ADD KEY `fk_verif_laporan` (`id_laporan`),
  ADD KEY `fk_verif_admin` (`id_admin`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `artikel_panduan`
--
ALTER TABLE `artikel_panduan`
  MODIFY `id_artikel` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `audit_aktivitas`
--
ALTER TABLE `audit_aktivitas`
  MODIFY `id_audit` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `catatan_pendampingan`
--
ALTER TABLE `catatan_pendampingan`
  MODIFY `id_catatan` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `distribusi_rujukan`
--
ALTER TABLE `distribusi_rujukan`
  MODIFY `id_penugasan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `ekspor_report`
--
ALTER TABLE `ekspor_report`
  MODIFY `id_ekspor` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `faq_bantuan`
--
ALTER TABLE `faq_bantuan`
  MODIFY `id_faq` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `hasil_penanganan`
--
ALTER TABLE `hasil_penanganan`
  MODIFY `id_hasil` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `lampiran_bukti`
--
ALTER TABLE `lampiran_bukti`
  MODIFY `id_lampiran` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `laporan`
--
ALTER TABLE `laporan`
  MODIFY `id_laporan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `master_jenis_kejadian`
--
ALTER TABLE `master_jenis_kejadian`
  MODIFY `id_jenis_kejadian` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `master_lokasi_kampus`
--
ALTER TABLE `master_lokasi_kampus`
  MODIFY `id_lokasi` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `pendampingan`
--
ALTER TABLE `pendampingan`
  MODIFY `id_pendampingan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `pesan_chat_privat`
--
ALTER TABLE `pesan_chat_privat`
  MODIFY `id_pesan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `petugas`
--
ALTER TABLE `petugas`
  MODIFY `id_petugas` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT untuk tabel `profil_pendamping`
--
ALTER TABLE `profil_pendamping`
  MODIFY `id_profil` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT untuk tabel `riwayat_notifikasi`
--
ALTER TABLE `riwayat_notifikasi`
  MODIFY `id_notifikasi` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `riwayat_status_laporan`
--
ALTER TABLE `riwayat_status_laporan`
  MODIFY `id_riwayat` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT untuk tabel `ruang_chat`
--
ALTER TABLE `ruang_chat`
  MODIFY `id_ruang` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `terlapor`
--
ALTER TABLE `terlapor`
  MODIFY `id_terlapor` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT untuk tabel `verifikasi_laporan`
--
ALTER TABLE `verifikasi_laporan`
  MODIFY `id_verifikasi` int(11) NOT NULL AUTO_INCREMENT;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `audit_aktivitas`
--
ALTER TABLE `audit_aktivitas`
  ADD CONSTRAINT `fk_audit_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_audit_petugas` FOREIGN KEY (`id_petugas`) REFERENCES `petugas` (`id_petugas`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `catatan_pendampingan`
--
ALTER TABLE `catatan_pendampingan`
  ADD CONSTRAINT `fk_catatan_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_catatan_penugasan` FOREIGN KEY (`id_penugasan`) REFERENCES `distribusi_rujukan` (`id_penugasan`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_catatan_petugas` FOREIGN KEY (`id_petugas`) REFERENCES `petugas` (`id_petugas`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_catatan_sesi` FOREIGN KEY (`id_pendampingan`) REFERENCES `pendampingan` (`id_pendampingan`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `distribusi_rujukan`
--
ALTER TABLE `distribusi_rujukan`
  ADD CONSTRAINT `fk_rujukan_admin` FOREIGN KEY (`id_admin_pengirim`) REFERENCES `petugas` (`id_petugas`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_rujukan_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_rujukan_petugas` FOREIGN KEY (`id_petugas_tujuan`) REFERENCES `petugas` (`id_petugas`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `ekspor_report`
--
ALTER TABLE `ekspor_report`
  ADD CONSTRAINT `fk_ekspor_admin` FOREIGN KEY (`id_admin`) REFERENCES `petugas` (`id_petugas`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `hasil_penanganan`
--
ALTER TABLE `hasil_penanganan`
  ADD CONSTRAINT `fk_hasil_admin` FOREIGN KEY (`id_admin`) REFERENCES `petugas` (`id_petugas`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_hasil_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `lampiran_bukti`
--
ALTER TABLE `lampiran_bukti`
  ADD CONSTRAINT `fk_lampiran_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `laporan`
--
ALTER TABLE `laporan`
  ADD CONSTRAINT `fk_laporan_jenis` FOREIGN KEY (`id_jenis_kejadian`) REFERENCES `master_jenis_kejadian` (`id_jenis_kejadian`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_laporan_lokasi` FOREIGN KEY (`id_lokasi`) REFERENCES `master_lokasi_kampus` (`id_lokasi`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `pendampingan`
--
ALTER TABLE `pendampingan`
  ADD CONSTRAINT `fk_sesi_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_sesi_penugasan` FOREIGN KEY (`id_penugasan`) REFERENCES `distribusi_rujukan` (`id_penugasan`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_sesi_petugas` FOREIGN KEY (`id_pendamping`) REFERENCES `petugas` (`id_petugas`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `pesan_chat_privat`
--
ALTER TABLE `pesan_chat_privat`
  ADD CONSTRAINT `fk_chat_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_chat_petugas` FOREIGN KEY (`id_petugas_pengirim`) REFERENCES `petugas` (`id_petugas`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_chat_ruang` FOREIGN KEY (`id_ruang`) REFERENCES `ruang_chat` (`id_ruang`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `profil_pendamping`
--
ALTER TABLE `profil_pendamping`
  ADD CONSTRAINT `fk_profil_petugas` FOREIGN KEY (`id_petugas`) REFERENCES `petugas` (`id_petugas`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `riwayat_notifikasi`
--
ALTER TABLE `riwayat_notifikasi`
  ADD CONSTRAINT `fk_notif_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `riwayat_status_laporan`
--
ALTER TABLE `riwayat_status_laporan`
  ADD CONSTRAINT `fk_riwayat_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_riwayat_petugas` FOREIGN KEY (`diubah_oleh`) REFERENCES `petugas` (`id_petugas`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `ruang_chat`
--
ALTER TABLE `ruang_chat`
  ADD CONSTRAINT `fk_ruang_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_ruang_penugasan` FOREIGN KEY (`id_penugasan`,`id_laporan`) REFERENCES `distribusi_rujukan` (`id_penugasan`, `id_laporan`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `terlapor`
--
ALTER TABLE `terlapor`
  ADD CONSTRAINT `fk_terlapor_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `verifikasi_laporan`
--
ALTER TABLE `verifikasi_laporan`
  ADD CONSTRAINT `fk_verif_admin` FOREIGN KEY (`id_admin`) REFERENCES `petugas` (`id_petugas`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_verif_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
