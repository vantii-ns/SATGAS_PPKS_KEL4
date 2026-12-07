<?php

namespace App\Controllers\Api\V1;

use CodeIgniter\RESTful\ResourceController;
use CodeIgniter\HTTP\Files\UploadedFile;
use App\Libraries\AdminEmailNotifier;
use App\Models\LaporanModel;
use App\Models\TerlaporModel;
use App\Models\RiwayatStatusModel;
use App\Models\NotifikasiModel;
use App\Models\AuditAktivitasModel;
use App\Models\RuangChatModel;
use App\Models\DistribusiModel;
use App\Models\LampiranBuktiModel;
use Config\Services;

/**
 * LaporanController
 *
 * POST   /api/v1/laporan                      ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ kirim laporan baru (publik)
 * GET    /api/v1/laporan/lacak/{nomor_tiket}  ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ lacak laporan (publik, verifikasi no HP)
 * GET    /api/v1/laporan                      ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ daftar semua laporan (admin)
 * GET    /api/v1/laporan/{id}                 ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ detail laporan (admin/pendamping)
 * GET    /api/v1/laporan/lampiran/{id}         ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ unduh lampiran (admin/pendamping yang ditugaskan)
 * PATCH  /api/v1/laporan/{id}/status          ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ perbarui status (admin, keterangan wajib)
 */
class LaporanController extends ResourceController
{
    protected $format = 'json';

    // ----------------------------------------------------------------
    // POST /api/v1/laporan  (publik ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â tidak butuh auth)
    // ----------------------------------------------------------------
    public function kirim()
    {
        helper('enkripsi');

        $uploadedFiles = [];
        if (str_starts_with(strtolower($this->request->getHeaderLine('Content-Type')), 'multipart/form-data')) {
            // Baca field individual ATAU JSON string 'payload'
            $post = $this->request->getPost();
            if (! empty($post['metode_pelaporan'])) {
                $input = $post;
                if (isset($input['terlapor']) && is_string($input['terlapor'])) {
                    try { $input['terlapor'] = json_decode($input['terlapor'], true, 512, JSON_THROW_ON_ERROR); }
                    catch (\JsonException $e) { return $this->failValidationErrors('Format terlapor tidak valid.'); }
                }
                if (isset($input['id_jenis_kejadian'])) $input['id_jenis_kejadian'] = (int) $input['id_jenis_kejadian'];
                if (isset($input['id_lokasi'])) $input['id_lokasi'] = (int) $input['id_lokasi'];
                if (isset($input['persetujuan_privasi'])) $input['persetujuan_privasi'] = filter_var($input['persetujuan_privasi'], FILTER_VALIDATE_BOOLEAN);
            } elseif (! empty($post['payload'])) {
                try { $input = json_decode($post['payload'], true, 512, JSON_THROW_ON_ERROR); }
                catch (\JsonException $e) { return $this->failValidationErrors('Format JSON laporan tidak valid.'); }
            } else {
                return $this->failValidationErrors('Data laporan tidak ditemukan.');
            }
        } else {
            try {
                $input = $this->request->getJSON(true);
            } catch (\CodeIgniter\HTTP\Exceptions\HTTPException $exception) {
                return $this->failValidationErrors('Format JSON laporan tidak valid.');
            }
        }
        if (! is_array($input)) {
            $input = $this->request->getPost();
        }
        if (! is_array($input)) {
            $input = [];
        }

        // --- Validasi field wajib ---
        $required = ['metode_pelaporan', 'peran_pelapor', 'jenis_kelamin',
                     'email_pelapor',
                     'id_jenis_kejadian', 'tanggal_kejadian', 'kronologi',
                     'persetujuan_privasi', 'terlapor'];

        foreach ($required as $f) {
            if (! array_key_exists($f, $input)
                || (empty($input[$f]) && $input[$f] !== 0 && $input[$f] !== false)) {
                return $this->failValidationErrors("Field '{$f}' wajib diisi.");
            }
        }
        if (! is_string($input['kronologi']) || mb_strlen(trim($input['kronologi'])) < 10) {
            return $this->failValidationErrors('Kronologi minimal 10 karakter.');
        }
        if (! in_array($input['persetujuan_privasi'], [true, 1, '1'], true)) {
            return $this->failValidationErrors('Persetujuan privasi wajib diberikan.');
        }

        $allowedMimeTypes = [
            'image/jpeg'      => 'jpg',
            'image/png'       => 'png',
            'application/pdf' => 'pdf',
            'audio/mpeg'      => 'mp3',
            'video/mp4'       => 'mp4',
        ];
        if (count($uploadedFiles) > 3) {
            return $this->failValidationErrors('Maksimal 3 lampiran dapat dikirim.');
        }
        foreach ($uploadedFiles as $file) {
            if (! $file instanceof UploadedFile || ! $file->isValid()) {
                return $this->failValidationErrors('Salah satu lampiran gagal diunggah.');
            }
            if ($file->getSize() > 10 * 1024 * 1024) {
                return $this->failValidationErrors('Ukuran setiap lampiran maksimal 10 MB.');
            }
            if (! array_key_exists($file->getMimeType(), $allowedMimeTypes)) {
                return $this->failValidationErrors('Format lampiran harus JPG, PNG, PDF, MP3, atau MP4.');
            }
        }

        // Validasi nilai enum
        if (($input['metode_pelaporan'] ?? null) !== 'anonim_terlindungi') {
            return $this->failValidationErrors('metode_pelaporan hanya boleh "anonim_terlindungi".');
        }
        if (! in_array($input['peran_pelapor'] ?? null, ['korban', 'saksi'], true)) {
            return $this->failValidationErrors('peran_pelapor hanya boleh "korban" atau "saksi".');
        }
        if (! in_array($input['jenis_kelamin'] ?? null, ['perempuan', 'laki_laki', 'tidak_menyebutkan'], true)) {
            return $this->failValidationErrors('jenis_kelamin tidak valid.');
        }

        // Validasi email
        if (! filter_var($input['email_pelapor'], FILTER_VALIDATE_EMAIL)) {
            return $this->failValidationErrors('Format email tidak valid.');
        }

        // Validasi no HP
        if (! preg_match('/^[0-9+][0-9\s\-]{7,18}$/', $input['no_hp_pelapor'])) {
            return $this->failValidationErrors('Format nomor handphone tidak valid.');
        }

        // Validasi tanggal (tidak boleh masa depan)
        if ($input['tanggal_kejadian'] > date('Y-m-d')) {
            return $this->failValidationErrors('Tanggal kejadian tidak boleh melebihi hari ini.');
        }

        // Validasi minimal 1 data terlapor
        $listTerlapor = $input['terlapor'];
        if (! is_array($listTerlapor) || count($listTerlapor) === 0) {
            return $this->failValidationErrors('Minimal 1 data terlapor wajib diisi.');
        }
        foreach ($listTerlapor as $i => $t) {
            if (! is_array($t)) {
                return $this->failValidationErrors("terlapor[{$i}] harus berupa objek.");
            }
            if (empty($t['kategori_terlapor'] ?? null)) {
                return $this->failValidationErrors("terlapor[{$i}].kategori_terlapor wajib diisi.");
            }
            if (empty($t['jenis_kelamin_terlapor'] ?? null)) {
                return $this->failValidationErrors("terlapor[{$i}].jenis_kelamin_terlapor wajib diisi.");
            }
            if (empty($t['identitas_diketahui'] ?? null)) {
                return $this->failValidationErrors("terlapor[{$i}].identitas_diketahui wajib diisi.");
            }
        }

        $db = \Config\Database::connect();
        $db->transStart();
        $storedPaths = [];

        $laporanModel = new LaporanModel();
        $nomorTiket   = $laporanModel->generateNomorTiket();
        $kodeVerif    = $laporanModel->generateKodeVerifikasi();

        $idLaporan = $laporanModel->simpanLaporan([
            'nomor_tiket'           => $nomorTiket,
            'kode_verifikasi_akses' => $kodeVerif,
            'metode_pelaporan'      => $input['metode_pelaporan'],
            'peran_pelapor'         => $input['peran_pelapor'],
            'jenis_kelamin'         => $input['jenis_kelamin'],
            'email_pelapor'         => $input['email_pelapor'],
            'no_hp_pelapor'         => $input['no_hp_pelapor'] ?? null,
            'nama_pelapor'          => $input['nama_pelapor'] ?? null,
            'id_jenis_kejadian'     => (int) $input['id_jenis_kejadian'],
            'tanggal_kejadian'      => $input['tanggal_kejadian'],
            'perkiraan_waktu'       => $input['perkiraan_waktu'] ?? null,
            'id_lokasi'             => isset($input['id_lokasi']) ? (int) $input['id_lokasi'] : null,
            'detail_lokasi_terbatas'=> $input['detail_lokasi_terbatas'] ?? null,
            'kronologi'             => $input['kronologi'],
            'kebutuhan_pelapor'     => $input['kebutuhan_pelapor'] ?? null,
            'persetujuan_privasi'   => 1,
            'status_laporan'        => 'baru',
        ]);

        if (! $idLaporan) {
            $db->transRollback();
            return $this->failServerError('Gagal menyimpan laporan.');
        }

        // Simpan data terlapor
        $terlaporModel = new TerlaporModel();
        if (! $terlaporModel->simpanBatch((int) $idLaporan, $listTerlapor)) {
            $db->transRollback();
            return $this->failServerError('Gagal menyimpan data terlapor.');
        }

        // Buat ruang chat admin-pelapor otomatis
        $ruangModel = new RuangChatModel();
        if (! $ruangModel->insert([
            'id_laporan'  => $idLaporan,
            'id_penugasan'=> null,
            'jenis_ruang' => 'admin_pelapor',
            'status_ruang'=> 'aktif',
        ])) {
            $db->transRollback();
            return $this->failServerError('Gagal membuat ruang komunikasi laporan.');
        }

        // Catat riwayat status awal
        $riwayatModel = new RiwayatStatusModel();
        if (! $riwayatModel->catat(
            (int) $idLaporan,
            null,
            null,
            'baru',
            'Laporan diterima melalui Ruang Aman Kampus. Nomor tiket dibuat untuk pelacakan.',
            'Submit otomatis publik'
        )) {
            $db->transRollback();
            return $this->failServerError('Gagal mencatat status awal laporan.');
        }

        // Log notifikasi pengiriman ID tiket ke email
        $notifModel = new NotifikasiModel();
        if (! $notifModel->catat(
            (int) $idLaporan,
            'LAPORAN_DITERIMA',
            'email',
            $input['email_pelapor'],
            "Laporan Anda berhasil diterima dengan nomor tiket {$nomorTiket}. "
            . 'Simpan nomor tiket ini untuk memantau perkembangan laporan Anda.',
            'Menunggu' // pengiriman email nyata butuh SMTP
        )) {
            $db->transRollback();
            return $this->failServerError('Gagal mencatat notifikasi laporan.');
        }

        $adminRows = $db->table('petugas')
            ->select('id_petugas, email')
            ->where('role', 'admin')
            ->where('is_active', 1)
            ->get()
            ->getResultArray();
        $adminNotifications = [];
        foreach ($adminRows as $admin) {
            $notificationId = $notifModel->catat(
                (int) $idLaporan,
                'LAPORAN_DITERIMA',
                'email',
                $admin['email'],
                "Laporan baru diterima. Nomor tiket: {$nomorTiket}.",
                'Menunggu'
            );
            if (! $notificationId) {
                $db->transRollback();
                return $this->failServerError('Gagal mencatat notifikasi admin.');
            }
            $adminNotifications[$notificationId] = $admin['email'];
        }

        if ($uploadedFiles !== []) {
            $uploadDirectory = WRITEPATH . 'uploads' . DIRECTORY_SEPARATOR . 'lampiran';
            if (! is_dir($uploadDirectory) && ! mkdir($uploadDirectory, 0700, true) && ! is_dir($uploadDirectory)) {
                $db->transRollback();
                return $this->failServerError('Direktori penyimpanan lampiran tidak dapat dibuat.');
            }

            $lampiranModel = new LampiranBuktiModel();
            foreach ($uploadedFiles as $file) {
                $mimeType = $file->getMimeType();
                $fileSize = $file->getSize();
                $storedName = bin2hex(random_bytes(16)) . '.' . $allowedMimeTypes[$mimeType];
                try {
                    $file->move($uploadDirectory, $storedName);
                } catch (\CodeIgniter\HTTP\Exceptions\HTTPException $exception) {
                    $db->transRollback();
                    $this->cleanupStoredAttachments($storedPaths);
                    return $this->failServerError('Gagal menyimpan lampiran laporan.');
                }

                $storedPath = $uploadDirectory . DIRECTORY_SEPARATOR . $storedName;
                $storedPaths[] = $storedPath;
                $originalName = basename(str_replace('\\', '/', $file->getClientName()));
                $originalName = preg_replace('/[\x00-\x1F\x7F]/', '', $originalName) ?? '';
                $originalName = mb_substr($originalName, 0, 255);
                if ($originalName === '') {
                    $originalName = 'lampiran';
                }
                if (! $lampiranModel->insert([
                    'id_laporan'      => (int) $idLaporan,
                    'nama_file_asli'  => $originalName,
                    'nama_file_simpan'=> $storedName,
                    'path_relatif'    => $storedPath,
                    'mime_type'       => $mimeType,
                    'ukuran_bytes'    => $fileSize,
                ])) {
                    $db->transRollback();
                    $this->cleanupStoredAttachments($storedPaths);
                    return $this->failServerError('Gagal mencatat lampiran laporan.');
                }
            }
        }

        $db->transComplete();

        if (! $db->transStatus()) {
            $this->cleanupStoredAttachments($storedPaths);
            return $this->failServerError('Transaksi database gagal.');
        }

        $adminEmailStatus = 'tidak_ada_admin';
        if ($adminNotifications !== []) {
            $emailNotifier = new AdminEmailNotifier();
            if (! $emailNotifier->isConfigured()) {
                $adminEmailStatus = 'menunggu_konfigurasi';
            } else {
                $sentCount = 0;
                $failedStatusCount = 0;
                foreach ($adminNotifications as $notificationId => $emailAddress) {
                    $sent = $emailNotifier->send(
                        $emailAddress,
                        "Laporan PPKS baru: {$nomorTiket}",
                        "Laporan baru telah tersimpan dan siap ditinjau di dashboard admin.\n"
                        . "Nomor tiket: {$nomorTiket}\n"
                        . 'Silakan masuk ke dashboard petugas untuk melihat detail.'
                    );
                    $deliveryStatus = $sent ? 'Terkirim' : 'Gagal';
                    if ($sent) {
                        $sentCount++;
                    }
                    if (! $notifModel->updateStatus($notificationId, $deliveryStatus)) {
                        $failedStatusCount++;
                        log_message('error', 'Gagal memperbarui status notifikasi admin {id}.', [
                            'id' => $notificationId,
                        ]);
                    }
                }

                if ($failedStatusCount > 0) {
                    $adminEmailStatus = 'gagal_mencatat_status';
                } elseif ($sentCount === count($adminNotifications)) {
                    $adminEmailStatus = 'terkirim';
                } elseif ($sentCount === 0) {
                    $adminEmailStatus = 'gagal';
                } else {
                    $adminEmailStatus = 'sebagian_gagal';
                }
            }
        }

        $adminEmailNote = match ($adminEmailStatus) {
            'terkirim' => 'Pemberitahuan email admin telah dikirim. Email otomatis kepada pelapor belum aktif.',
            'menunggu_konfigurasi' => 'Laporan tersimpan untuk admin, tetapi SMTP belum dikonfigurasi sehingga email admin belum dikirim.',
            'tidak_ada_admin' => 'Laporan tersimpan, tetapi belum ada akun admin aktif untuk menerima email.',
            'gagal', 'sebagian_gagal', 'gagal_mencatat_status' => 'Laporan tersimpan untuk admin, tetapi pengiriman email bermasalah. Periksa konfigurasi dan log backend.',
            default => 'Laporan berhasil disimpan. Simpan nomor tiket untuk pelacakan.',
        };

        return $this->respondCreated([
            'status'       => 'success',
            'message'      => 'Laporan berhasil dikirim. Simpan nomor tiket untuk pelacakan.',
            'nomor_tiket'  => $nomorTiket,
            'kode_verifikasi_akses' => $kodeVerif,
            'notifikasi_admin' => $adminEmailStatus,
            'catatan'      => $adminEmailNote,
        ]);
    }

    // ----------------------------------------------------------------
    // GET /api/v1/laporan/lacak/{nomor_tiket}  (publik)
    // ----------------------------------------------------------------
    public function lacak(string $nomorTiket)
    {
        // Verifikasi akses via Email (header X-Kode-Akses)
        $emailInput = trim($this->request->getHeaderLine('X-Kode-Akses')
            ?: $this->request->getGet('email') ?? '');

        if (! $emailInput) {
            return $this->failValidationErrors('Email verifikasi diperlukan (header X-Kode-Akses).');
        }

        helper('enkripsi');

        $laporanModel = new LaporanModel();
        $laporan = $laporanModel
            ->select('id_laporan, nomor_tiket, peran_pelapor, jenis_kelamin, id_jenis_kejadian, '
                   . 'tanggal_kejadian, id_lokasi, status_laporan, email_pelapor, created_at')
            ->where('nomor_tiket', $nomorTiket)
            ->first();

        if (! $laporan) {
            return $this->failNotFound('Nomor tiket tidak ditemukan.');
        }

        // Verifikasi email
        $emailTersimpan = dekripsi_field($laporan['email_pelapor'] ?? '');
        if (strtolower(trim($emailInput)) !== strtolower(trim($emailTersimpan))) {
            return $this->failUnauthorized('Verifikasi gagal. Email tidak sesuai.');
        }

        unset($laporan['email_pelapor']);

        // Riwayat status publik (keterangan tampil, catatan_internal tidak)
        $riwayatModel = new RiwayatStatusModel();
        $riwayat = $riwayatModel->getRiwayatPublik((int) $laporan['id_laporan']);

        // Ruang chat terkait laporan
        $ruangModel = new RuangChatModel();
        $ruangChat  = $ruangModel->getAktifByLaporan((int) $laporan['id_laporan']);

        // Rujukan pendamping yang aktif
        $distribusiModel = new DistribusiModel();
        $rujukan = $distribusiModel->getByLaporan((int) $laporan['id_laporan']);

        return $this->respond([
            'status'  => 'success',
            'laporan' => array_merge($laporan, [
                'riwayat_status' => $riwayat,
                'ruang_chat'     => array_map(fn($r) => [
                    'id_ruang'   => $r['id_ruang'],
                    'jenis_ruang'=> $r['jenis_ruang'],
                    'status_ruang'=> $r['status_ruang'],
                ], $ruangChat),
                'rujukan_aktif'  => array_map(fn($r) => [
                    'bidang_rujukan'    => $r['bidang_rujukan'],
                    'status_penugasan'  => $r['status_penugasan'],
                    'tanggal_penugasan' => $r['tanggal_penugasan'],
                ], $rujukan),
            ]),
        ]);
    }

    // ----------------------------------------------------------------
    // GET /api/v1/laporan  (admin ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â butuh auth)
    // ----------------------------------------------------------------
    public function index()
    {
        $session = Services::session();
        $petugas = $session->get('ppks_petugas');

        $laporanModel = new LaporanModel();

        // Filter opsional
        $status = $this->request->getGet('status');
        $builder = $laporanModel->select(
            'laporan.id_laporan, laporan.nomor_tiket, laporan.peran_pelapor, laporan.jenis_kelamin, '
            . 'laporan.id_jenis_kejadian, master_jenis_kejadian.nama_jenis, '
            . 'laporan.tanggal_kejadian, laporan.status_laporan, laporan.created_at'
        )->join(
            'master_jenis_kejadian',
            'master_jenis_kejadian.id_jenis_kejadian = laporan.id_jenis_kejadian',
            'left'
        );

        if ($status) {
            $builder->where('status_laporan', $status);
        }

        $laporan = $builder->orderBy('created_at', 'DESC')->findAll();
        $rujukanRows = \Config\Database::connect()
            ->table('distribusi_rujukan')
            ->select('id_laporan, bidang_rujukan, status_penugasan, tanggal_penugasan')
            ->whereIn('status_penugasan', ['ditugaskan', 'aktif'])
            ->get()
            ->getResultArray();
        $rujukanByLaporan = [];
        foreach ($rujukanRows as $rujukan) {
            $rujukanByLaporan[$rujukan['id_laporan']][] = [
                'bidang_rujukan' => $rujukan['bidang_rujukan'],
                'status_penugasan' => $rujukan['status_penugasan'],
                'tanggal_penugasan' => $rujukan['tanggal_penugasan'],
            ];
        }
        foreach ($laporan as &$item) {
            $item['rujukan_aktif'] = $rujukanByLaporan[$item['id_laporan']] ?? [];
        }
        unset($item);

        return $this->respond([
            'status' => 'success',
            'total'  => count($laporan),
            'data'   => $laporan,
        ]);
    }

    // ----------------------------------------------------------------
    // GET /api/v1/laporan/{id}  (admin/pendamping ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â butuh auth)
    // ----------------------------------------------------------------
    public function show($id = null)
    {
        $session  = Services::session();
        $petugas  = $session->get('ppks_petugas');
        $isAdmin  = $petugas['role'] === 'admin';

        $laporanModel = new LaporanModel();

        // Admin dapat akses data sensitif terdekripsi; pendamping tidak
        if ($isAdmin) {
            $laporan = $laporanModel->getWithDecrypted((int) $id);
        } else {
            $laporan = $laporanModel
                ->select('id_laporan, nomor_tiket, peran_pelapor, jenis_kelamin, id_jenis_kejadian, '
                       . 'tanggal_kejadian, id_lokasi, kronologi, kebutuhan_pelapor, status_laporan, created_at')
                ->find((int) $id);
        }

        if (! $laporan) {
            return $this->failNotFound('Laporan tidak ditemukan.');
        }

        // Tambahkan data pendukung
        $terlaporModel = new TerlaporModel();
        $riwayatModel  = new RiwayatStatusModel();

        $laporan['terlapor']       = $terlaporModel->getByLaporan((int) $id);
        $laporan['riwayat_status'] = $riwayatModel->getByLaporan((int) $id);
        $laporan['lampiran']       = (new LampiranBuktiModel())->select(
            'id_lampiran, nama_file_asli, mime_type, ukuran_bytes, path_relatif, created_at'
        )->where('id_laporan', (int) $id)->findAll();

        return $this->respond([
            'status' => 'success',
            'data'   => $laporan,
        ]);
    }

    public function unduhLampiran($id = null)
    {
        $attachment = (new LampiranBuktiModel())->find((int) $id);
        if (! $attachment) {
            return $this->failNotFound('Lampiran tidak ditemukan.');
        }

        $session = Services::session();
        $petugas = $session->get('ppks_petugas');
        if (($petugas['role'] ?? null) !== 'admin') {
            $isAssigned = \Config\Database::connect()
                ->table('distribusi_rujukan')
                ->where('id_laporan', $attachment['id_laporan'])
                ->where('id_petugas_tujuan', $petugas['id_petugas'] ?? 0)
                ->whereIn('status_penugasan', ['ditugaskan', 'aktif', 'selesai'])
                ->countAllResults() > 0;
            if (! $isAssigned) {
                return $this->failForbidden('Anda tidak memiliki akses ke lampiran laporan ini.');
            }
        }

        $path = $attachment['path_relatif'];
        if (! is_file($path) || ! is_readable($path)) {
            return $this->failNotFound('File lampiran tidak tersedia.');
        }

        return $this->response
            ->download($path, null)
            ->setFileName($attachment['nama_file_asli'])
            ->setHeader('Content-Type', $attachment['mime_type'])
            ->setHeader('X-Content-Type-Options', 'nosniff');
    }

    private function cleanupStoredAttachments(array $paths): void
    {
        foreach ($paths as $path) {
            if (is_file($path) && ! unlink($path)) {
                log_message('error', 'Gagal membersihkan file lampiran {file}.', [
                    'file' => basename($path),
                ]);
            }
        }
    }

    // ----------------------------------------------------------------
    // PATCH /api/v1/laporan/{id}/status  (admin ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â butuh auth)
    // ----------------------------------------------------------------
    public function updateStatus($id = null)
    {
        $session = Services::session();
        $petugas = $session->get('ppks_petugas');

        $input = $this->request->getJSON(true) ?? $this->request->getPost();

        if (empty($input['status_laporan'])) {
            return $this->failValidationErrors('Field status_laporan wajib diisi.');
        }
        if (empty(trim($input['keterangan'] ?? ''))) {
            return $this->failValidationErrors('Field keterangan wajib diisi untuk setiap perubahan status.');
        }

        $validStatus = ['baru', 'terverifikasi', 'ditugaskan', 'dalam_pendampingan', 'selesai'];
        if (! in_array($input['status_laporan'], $validStatus, true)) {
            return $this->failValidationErrors('Status laporan tidak valid.');
        }

        $laporanModel = new LaporanModel();
        $laporan = $laporanModel->select('id_laporan, status_laporan')->find((int) $id);

        if (! $laporan) {
            return $this->failNotFound('Laporan tidak ditemukan.');
        }

        $db = \Config\Database::connect();
        $db->transStart();

        $laporanModel->update((int) $id, ['status_laporan' => $input['status_laporan']]);

        $riwayatModel = new RiwayatStatusModel();
        $riwayatModel->catat(
            (int) $id,
            (int) $petugas['id_petugas'],
            $laporan['status_laporan'],
            $input['status_laporan'],
            $input['keterangan'],
            $input['catatan_internal'] ?? null
        );

        $auditModel = new AuditAktivitasModel();
        $auditModel->catat(
            (int) $petugas['id_petugas'],
            (int) $id,
            'ubah_status',
            "Status laporan diubah dari '{$laporan['status_laporan']}' menjadi '{$input['status_laporan']}'.",
            'laporan',
            (int) $id,
            $this->request->getIPAddress()
        );

        $db->transComplete();

        if (! $db->transStatus()) {
            return $this->failServerError('Gagal memperbarui status.');
        }

        return $this->respond([
            'status'  => 'success',
            'message' => 'Status laporan berhasil diperbarui.',
        ]);
    }
}
