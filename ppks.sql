-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 27 Nov 2026 pada 01.54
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
-- Database: `ppks`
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `catatan_pendampingan`
--

CREATE TABLE `catatan_pendampingan` (
  `id_catatan` int(11) NOT NULL,
  `id_penugasan` int(11) NOT NULL,
  `id_laporan` int(11) NOT NULL,
  `id_petugas` int(11) NOT NULL,
  `kategori_catatan` enum('Catatan Psikolog','Catatan Hukum','Dampingan Tambahan') NOT NULL,
  `tanggal_pendampingan` date NOT NULL,
  `ringkasan_tindakan` text NOT NULL,
  `rencana_tindak_lanjut` text DEFAULT NULL,
  `akses_terbatas` tinyint(1) NOT NULL DEFAULT 1 COMMENT 'Tidak boleh tampil ke Pelapor/Admin non-berwenang',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `distribusi_rujukan`
--

CREATE TABLE `distribusi_rujukan` (
  `id_penugasan` int(11) NOT NULL,
  `id_laporan` int(11) NOT NULL,
  `id_admin_pengirim` int(11) NOT NULL,
  `tipe_tindak_lanjut` enum('Distribusi Unit','Rujukan Konseling','Rujukan Hukum') NOT NULL,
  `unit_tujuan` varchar(120) DEFAULT NULL,
  `id_petugas_tujuan` int(11) DEFAULT NULL COMMENT 'Terisi jika dirujuk ke Konselor / Pendamping Hukum',
  `instruksi_penugasan` text DEFAULT NULL,
  `status_penugasan` enum('Ditugaskan','Pendampingan Berjalan','Selesai') NOT NULL DEFAULT 'Ditugaskan',
  `tanggal_penugasan` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `distribusi_rujukan`
--

INSERT INTO `distribusi_rujukan` (`id_penugasan`, `id_laporan`, `id_admin_pengirim`, `tipe_tindak_lanjut`, `unit_tujuan`, `id_petugas_tujuan`, `instruksi_penugasan`, `status_penugasan`, `tanggal_penugasan`, `updated_at`) VALUES
(1, 1, 1, 'Rujukan Konseling', 'Unit Layanan Konseling PPKS', 2, 'Mohon dijadwalkan sesi asesmen awal dan pendampingan psikologis.', 'Pendampingan Berjalan', '2026-11-15 06:52:37', '2026-11-15 06:52:37');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `faq_bantuan`
--

INSERT INTO `faq_bantuan` (`id_faq`, `pertanyaan`, `jawaban`, `urutan`, `is_active`) VALUES
(1, 'Apakah saya harus membuat akun untuk melapor?', 'Tidak. Pelapor dapat langsung membuat laporan tanpa login dan dapat memilih opsi pelaporan anonim.', 1, 1),
(2, 'Mengapa nomor handphone tetap wajib diisi saat melapor secara anonim?', 'Nomor handphone hanya digunakan untuk keperluan verifikasi akses pelacakan laporan dan komunikasi tindak lanjut oleh petugas berwenang.', 2, 1);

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `laporan`
--

CREATE TABLE `laporan` (
  `id_laporan` int(11) NOT NULL,
  `nomor_tiket` varchar(30) NOT NULL COMMENT 'ID unik pelacakan, misal: SK-20261115-001',
  `kode_verifikasi_akses` varchar(20) NOT NULL COMMENT 'Kode tambahan untuk verifikasi akses lacak & chat',
  `metode_pelaporan` enum('identitas_terlindungi','anonim') NOT NULL DEFAULT 'anonim',
  `peran_pelapor` enum('korban_langsung','saksi','teman_korban','pihak_lain') NOT NULL,
  `nama_pelapor` varchar(150) DEFAULT NULL COMMENT 'Kosong jika anonim, atau diisi nama samaran',
  `id_jenis_kejadian` int(11) NOT NULL,
  `tanggal_kejadian` date NOT NULL COMMENT 'Validasi aplikasi: maksimal tanggal hari ini',
  `perkiraan_waktu` varchar(100) DEFAULT NULL,
  `id_lokasi` int(11) DEFAULT NULL,
  `detail_lokasi_terbatas` varchar(255) DEFAULT NULL COMMENT 'Akses terbatas internal, tidak untuk peta publik',
  `kronologi` text NOT NULL,
  `no_hp_pelapor` varchar(30) NOT NULL,
  `email_pelapor` varchar(150) DEFAULT NULL,
  `kanal_notifikasi` enum('whatsapp','email','keduanya','tidak_ada') NOT NULL DEFAULT 'whatsapp',
  `persetujuan_privasi` tinyint(1) NOT NULL DEFAULT 1,
  `status_laporan` enum('Diterima','Dalam Verifikasi','Dalam Penanganan','Menunggu Tindak Lanjut','Selesai','Ditolak') NOT NULL DEFAULT 'Diterima',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `laporan`
--

INSERT INTO `laporan` (`id_laporan`, `nomor_tiket`, `kode_verifikasi_akses`, `metode_pelaporan`, `peran_pelapor`, `nama_pelapor`, `id_jenis_kejadian`, `tanggal_kejadian`, `perkiraan_waktu`, `id_lokasi`, `detail_lokasi_terbatas`, `kronologi`, `no_hp_pelapor`, `email_pelapor`, `kanal_notifikasi`, `persetujuan_privasi`, `status_laporan`, `created_at`, `updated_at`) VALUES
(1, 'SK-20261115-001', '849201', 'anonim', 'korban_langsung', NULL, 2, '2026-11-12', 'Sekitar pukul 14.30 WIB', 1, NULL, 'Contoh data kronologi laporan simulasi untuk pengujian alur verifikasi, rujukan pendampingan, dan pelacakan status.', '081234567890', NULL, 'whatsapp', 1, 'Dalam Penanganan', '2026-11-15 06:52:37', '2026-11-15 06:52:37');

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
  `is_verified_resmi` tinyint(1) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `master_jenis_kejadian`
--

INSERT INTO `master_jenis_kejadian` (`id_jenis_kejadian`, `kode_jenis`, `nama_jenis`, `deskripsi_singkat`, `dasar_hukum`, `is_verified_resmi`, `is_active`) VALUES
(1, 'PMA-01', 'Kekerasan Seksual Fisik (Placeholder PMA 73/2022)', 'Menunggu verifikasi redaksi resmi naskah PMA No. 73 Tahun 2022', 'PMA No. 73 Tahun 2022', 0, 1),
(2, 'PMA-02', 'Kekerasan Seksual Non-Fisik / Verbal (Placeholder PMA 73/2022)', 'Menunggu verifikasi redaksi resmi naskah PMA No. 73 Tahun 2022', 'PMA No. 73 Tahun 2022', 0, 1),
(3, 'PMA-03', 'Kekerasan Seksual Berbasis Elektronik / Daring (Placeholder PMA 73/2022)', 'Menunggu verifikasi redaksi resmi naskah PMA No. 73 Tahun 2022', 'PMA No. 73 Tahun 2022', 0, 1);

-- --------------------------------------------------------

--
-- Struktur dari tabel `master_lokasi_kampus`
--

CREATE TABLE `master_lokasi_kampus` (
  `id_lokasi` int(11) NOT NULL,
  `nama_area` varchar(150) NOT NULL,
  `kategori_zona` varchar(80) DEFAULT 'Area Akademik',
  `koordinat_agregat_lat` decimal(10,7) DEFAULT NULL,
  `koordinat_agregat_lng` decimal(10,7) DEFAULT NULL,
  `keterangan_zona` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `master_lokasi_kampus`
--

INSERT INTO `master_lokasi_kampus` (`id_lokasi`, `nama_area`, `kategori_zona`, `koordinat_agregat_lat`, `koordinat_agregat_lng`, `keterangan_zona`, `is_active`) VALUES
(1, 'Zona Fakultas Sains dan Teknologi', 'Area Akademik', -7.3221500, 112.7341200, 'Data agregat tingkat fakultas', 1),
(2, 'Zona Gedung Perkuliahan Umum', 'Area Akademik', -7.3228900, 112.7335400, 'Data agregat ruang publik kampus', 1),
(3, 'Zona Area Parkir & Akses Gerbang', 'Area Penunjang', -7.3234100, 112.7329800, 'Data agregat area luar gedung', 1);

-- --------------------------------------------------------

--
-- Struktur dari tabel `pesan_chat_privat`
--

CREATE TABLE `pesan_chat_privat` (
  `id_pesan` int(11) NOT NULL,
  `id_laporan` int(11) NOT NULL,
  `peran_pengirim` enum('pelapor','admin_ppks','konseling_hukum') NOT NULL,
  `id_petugas_pengirim` int(11) DEFAULT NULL COMMENT 'NULL jika pengirim adalah pelapor',
  `nama_tampilan_pengirim` varchar(100) NOT NULL,
  `isi_pesan` text NOT NULL,
  `status_pesan` enum('terkirim','gagal') NOT NULL DEFAULT 'terkirim',
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `pesan_chat_privat`
--

INSERT INTO `pesan_chat_privat` (`id_pesan`, `id_laporan`, `peran_pengirim`, `id_petugas_pengirim`, `nama_tampilan_pengirim`, `isi_pesan`, `status_pesan`, `is_read`, `created_at`) VALUES
(1, 1, 'admin_ppks', 1, 'Admin Satgas PPKS', 'Halo, laporan Anda dengan tiket SK-20261115-001 telah kami terima dan teruskan ke konselor.', 'terkirim', 0, '2026-11-15 06:52:37'),
(2, 1, 'pelapor', NULL, 'Pelapor (Anonim)', 'Terima kasih, saya bersedia dihubungi untuk sesi konseling.', 'terkirim', 0, '2026-11-15 06:52:37');

-- --------------------------------------------------------

--
-- Struktur dari tabel `petugas`
--

CREATE TABLE `petugas` (
  `id_petugas` int(11) NOT NULL,
  `nama_lengkap` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `username` varchar(80) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('admin_ppks','konselor','pendamping_hukum') NOT NULL,
  `unit_kerja` varchar(120) DEFAULT 'Satgas PPKS UINSA',
  `no_hp` varchar(30) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `petugas`
--

INSERT INTO `petugas` (`id_petugas`, `nama_lengkap`, `email`, `username`, `password_hash`, `role`, `unit_kerja`, `no_hp`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Admin Satgas PPKS (Demo)', 'admin.ppks@uinsa.ac.id', 'admin_ppks', '$2y$10$demoHashAdminPPKS2026', 'admin_ppks', 'Sekretariat Satgas PPKS UINSA', '081200000001', 1, '2026-11-15 06:52:37', '2026-11-15 06:52:37'),
(2, 'Dr. Rina Kusuma, M.Psi. (Demo)', 'konselor.rina@uinsa.ac.id', 'konselor_rina', '$2y$10$demoHashKonselor2026', 'konselor', 'Unit Layanan Konseling PPKS', '081200000002', 1, '2026-11-15 06:52:37', '2026-11-15 06:52:37'),
(3, 'Ahmad Fauzi, S.H., M.H. (Demo)', 'hukum.fauzi@uinsa.ac.id', 'hukum_fauzi', '$2y$10$demoHashHukum2026', 'pendamping_hukum', 'Unit Bantuan Hukum PPKS', '081200000003', 1, '2026-11-15 06:52:37', '2026-11-15 06:52:37');

-- --------------------------------------------------------

--
-- Struktur dari tabel `riwayat_notifikasi`
--

CREATE TABLE `riwayat_notifikasi` (
  `id_notifikasi` int(11) NOT NULL,
  `id_laporan` int(11) NOT NULL,
  `pemicu_event` enum('LAPORAN_DITERIMA','PERUBAHAN_STATUS','PESAN_BARU') NOT NULL,
  `kanal` enum('whatsapp','email') NOT NULL,
  `tujuan_kontak` varchar(150) NOT NULL,
  `pesan_notifikasi` varchar(255) NOT NULL COMMENT 'Tanpa detail sensitif kasus',
  `status_pengiriman` enum('Menunggu','Terkirim','Gagal') NOT NULL DEFAULT 'Menunggu',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `riwayat_status_laporan`
--

CREATE TABLE `riwayat_status_laporan` (
  `id_riwayat` int(11) NOT NULL,
  `id_laporan` int(11) NOT NULL,
  `diubah_oleh` int(11) DEFAULT NULL COMMENT 'NULL jika dibuat otomatis sistem saat submit',
  `status_sebelumnya` varchar(50) DEFAULT NULL,
  `status_baru` varchar(50) NOT NULL,
  `ringkasan_publik` varchar(255) NOT NULL COMMENT 'Aman ditampilkan ke pelapor saat Lacak Laporan',
  `catatan_internal` text DEFAULT NULL COMMENT 'Hanya dapat dilihat petugas internal',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `riwayat_status_laporan`
--

INSERT INTO `riwayat_status_laporan` (`id_riwayat`, `id_laporan`, `diubah_oleh`, `status_sebelumnya`, `status_baru`, `ringkasan_publik`, `catatan_internal`, `created_at`) VALUES
(1, 1, NULL, NULL, 'Diterima', 'Laporan berhasil diterima oleh sistem dan menunggu verifikasi petugas.', 'Submit otomatis dari form publik', '2026-11-15 06:52:37'),
(2, 1, 1, 'Diterima', 'Dalam Verifikasi', 'Laporan sedang diperiksa kelengkapannya oleh Admin Satgas PPKS.', 'Verifikasi awal valid', '2026-11-15 06:52:37'),
(3, 1, 1, 'Dalam Verifikasi', 'Dalam Penanganan', 'Laporan telah diteruskan ke unit pendampingan terkait.', 'Dirujuk ke Konselor Rina', '2026-11-15 06:52:37');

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `artikel_panduan`
--
ALTER TABLE `artikel_panduan`
  ADD PRIMARY KEY (`id_artikel`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indeks untuk tabel `catatan_pendampingan`
--
ALTER TABLE `catatan_pendampingan`
  ADD PRIMARY KEY (`id_catatan`),
  ADD KEY `fk_pendampingan_penugasan` (`id_penugasan`),
  ADD KEY `fk_pendampingan_laporan` (`id_laporan`),
  ADD KEY `fk_pendampingan_petugas` (`id_petugas`);

--
-- Indeks untuk tabel `distribusi_rujukan`
--
ALTER TABLE `distribusi_rujukan`
  ADD PRIMARY KEY (`id_penugasan`),
  ADD KEY `fk_rujukan_laporan` (`id_laporan`),
  ADD KEY `fk_rujukan_admin` (`id_admin_pengirim`),
  ADD KEY `fk_rujukan_petugas` (`id_petugas_tujuan`);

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
  ADD UNIQUE KEY `id_laporan` (`id_laporan`),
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
  ADD UNIQUE KEY `nomor_tiket` (`nomor_tiket`),
  ADD KEY `fk_laporan_jenis` (`id_jenis_kejadian`),
  ADD KEY `fk_laporan_lokasi` (`id_lokasi`);

--
-- Indeks untuk tabel `master_jenis_kejadian`
--
ALTER TABLE `master_jenis_kejadian`
  ADD PRIMARY KEY (`id_jenis_kejadian`),
  ADD UNIQUE KEY `kode_jenis` (`kode_jenis`);

--
-- Indeks untuk tabel `master_lokasi_kampus`
--
ALTER TABLE `master_lokasi_kampus`
  ADD PRIMARY KEY (`id_lokasi`);

--
-- Indeks untuk tabel `pesan_chat_privat`
--
ALTER TABLE `pesan_chat_privat`
  ADD PRIMARY KEY (`id_pesan`),
  ADD KEY `fk_chat_laporan` (`id_laporan`),
  ADD KEY `fk_chat_petugas` (`id_petugas_pengirim`);

--
-- Indeks untuk tabel `petugas`
--
ALTER TABLE `petugas`
  ADD PRIMARY KEY (`id_petugas`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `username` (`username`);

--
-- Indeks untuk tabel `riwayat_notifikasi`
--
ALTER TABLE `riwayat_notifikasi`
  ADD PRIMARY KEY (`id_notifikasi`),
  ADD KEY `fk_notif_laporan` (`id_laporan`);

--
-- Indeks untuk tabel `riwayat_status_laporan`
--
ALTER TABLE `riwayat_status_laporan`
  ADD PRIMARY KEY (`id_riwayat`),
  ADD KEY `fk_riwayat_laporan` (`id_laporan`),
  ADD KEY `fk_riwayat_petugas` (`diubah_oleh`);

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
-- AUTO_INCREMENT untuk tabel `pesan_chat_privat`
--
ALTER TABLE `pesan_chat_privat`
  MODIFY `id_pesan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `petugas`
--
ALTER TABLE `petugas`
  MODIFY `id_petugas` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `riwayat_notifikasi`
--
ALTER TABLE `riwayat_notifikasi`
  MODIFY `id_notifikasi` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `riwayat_status_laporan`
--
ALTER TABLE `riwayat_status_laporan`
  MODIFY `id_riwayat` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT untuk tabel `verifikasi_laporan`
--
ALTER TABLE `verifikasi_laporan`
  MODIFY `id_verifikasi` int(11) NOT NULL AUTO_INCREMENT;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `catatan_pendampingan`
--
ALTER TABLE `catatan_pendampingan`
  ADD CONSTRAINT `fk_pendampingan_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_pendampingan_penugasan` FOREIGN KEY (`id_penugasan`) REFERENCES `distribusi_rujukan` (`id_penugasan`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_pendampingan_petugas` FOREIGN KEY (`id_petugas`) REFERENCES `petugas` (`id_petugas`);

--
-- Ketidakleluasaan untuk tabel `distribusi_rujukan`
--
ALTER TABLE `distribusi_rujukan`
  ADD CONSTRAINT `fk_rujukan_admin` FOREIGN KEY (`id_admin_pengirim`) REFERENCES `petugas` (`id_petugas`),
  ADD CONSTRAINT `fk_rujukan_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_rujukan_petugas` FOREIGN KEY (`id_petugas_tujuan`) REFERENCES `petugas` (`id_petugas`);

--
-- Ketidakleluasaan untuk tabel `hasil_penanganan`
--
ALTER TABLE `hasil_penanganan`
  ADD CONSTRAINT `fk_hasil_admin` FOREIGN KEY (`id_admin`) REFERENCES `petugas` (`id_petugas`),
  ADD CONSTRAINT `fk_hasil_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `lampiran_bukti`
--
ALTER TABLE `lampiran_bukti`
  ADD CONSTRAINT `fk_lampiran_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `laporan`
--
ALTER TABLE `laporan`
  ADD CONSTRAINT `fk_laporan_jenis` FOREIGN KEY (`id_jenis_kejadian`) REFERENCES `master_jenis_kejadian` (`id_jenis_kejadian`),
  ADD CONSTRAINT `fk_laporan_lokasi` FOREIGN KEY (`id_lokasi`) REFERENCES `master_lokasi_kampus` (`id_lokasi`);

--
-- Ketidakleluasaan untuk tabel `pesan_chat_privat`
--
ALTER TABLE `pesan_chat_privat`
  ADD CONSTRAINT `fk_chat_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_chat_petugas` FOREIGN KEY (`id_petugas_pengirim`) REFERENCES `petugas` (`id_petugas`);

--
-- Ketidakleluasaan untuk tabel `riwayat_notifikasi`
--
ALTER TABLE `riwayat_notifikasi`
  ADD CONSTRAINT `fk_notif_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `riwayat_status_laporan`
--
ALTER TABLE `riwayat_status_laporan`
  ADD CONSTRAINT `fk_riwayat_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_riwayat_petugas` FOREIGN KEY (`diubah_oleh`) REFERENCES `petugas` (`id_petugas`);

--
-- Ketidakleluasaan untuk tabel `verifikasi_laporan`
--
ALTER TABLE `verifikasi_laporan`
  ADD CONSTRAINT `fk_verif_admin` FOREIGN KEY (`id_admin`) REFERENCES `petugas` (`id_petugas`),
  ADD CONSTRAINT `fk_verif_laporan` FOREIGN KEY (`id_laporan`) REFERENCES `laporan` (`id_laporan`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
