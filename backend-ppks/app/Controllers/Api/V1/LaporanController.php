<?php

namespace App\Controllers\Api\V1;

use CodeIgniter\RESTful\ResourceController;
use App\Models\LaporanModel;
use App\Models\TerlaporModel;
use App\Models\RiwayatStatusModel;
use App\Models\NotifikasiModel;
use App\Models\AuditAktivitasModel;
use App\Models\RuangChatModel;
use App\Models\DistribusiModel;
use Config\Services;

/**
 * LaporanController
 *
 * POST   /api/v1/laporan                      – kirim laporan baru (publik)
 * GET    /api/v1/laporan/lacak/{nomor_tiket}  – lacak laporan (publik, verifikasi no HP)
 * GET    /api/v1/laporan                      – daftar semua laporan (admin)
 * GET    /api/v1/laporan/{id}                 – detail laporan (admin/pendamping)
 * PATCH  /api/v1/laporan/{id}/status          – perbarui status (admin, keterangan wajib)
 */
class LaporanController extends ResourceController
{
    protected $format = 'json';

    // ----------------------------------------------------------------
    // POST /api/v1/laporan  (publik — tidak butuh auth)
    // ----------------------------------------------------------------
    public function kirim()
    {
        helper('enkripsi');

        $input = $this->request->getJSON(true) ?? $this->request->getPost();
        if (! is_array($input)) {
            $input = [];
        }

        // --- Validasi field wajib ---
        $required = ['metode_pelaporan', 'peran_pelapor', 'jenis_kelamin',
                     'email_pelapor', 'no_hp_pelapor',
                     'id_jenis_kejadian', 'tanggal_kejadian', 'kronologi',
                     'persetujuan_privasi', 'terlapor'];

        foreach ($required as $f) {
            if (! array_key_exists($f, $input)
                || (empty($input[$f]) && $input[$f] !== 0 && $input[$f] !== false)) {
                return $this->failValidationErrors("Field '{$f}' wajib diisi.");
            }
        }
        if (! in_array($input['persetujuan_privasi'], [true, 1, '1'], true)) {
            return $this->failValidationErrors('Persetujuan privasi wajib diberikan.');
        }

        // Validasi nilai enum
        if ($input['metode_pelaporan'] !== 'anonim_terlindungi') {
            return $this->failValidationErrors('metode_pelaporan hanya boleh "anonim_terlindungi".');
        }
        if (! in_array($input['peran_pelapor'], ['korban', 'saksi'], true)) {
            return $this->failValidationErrors('peran_pelapor hanya boleh "korban" atau "saksi".');
        }
        if (! in_array($input['jenis_kelamin'], ['perempuan', 'laki_laki', 'tidak_menyebutkan'], true)) {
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
            if (empty($t['kategori_terlapor'])) {
                return $this->failValidationErrors("terlapor[{$i}].kategori_terlapor wajib diisi.");
            }
            if (empty($t['jenis_kelamin_terlapor'])) {
                return $this->failValidationErrors("terlapor[{$i}].jenis_kelamin_terlapor wajib diisi.");
            }
            if (empty($t['identitas_diketahui'])) {
                return $this->failValidationErrors("terlapor[{$i}].identitas_diketahui wajib diisi.");
            }
        }

        $db = \Config\Database::connect();
        $db->transStart();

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
            'no_hp_pelapor'         => $input['no_hp_pelapor'],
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
        $terlaporModel->simpanBatch((int) $idLaporan, $listTerlapor);

        // Buat ruang chat admin-pelapor otomatis
        $ruangModel = new RuangChatModel();
        $ruangModel->insert([
            'id_laporan'  => $idLaporan,
            'id_penugasan'=> null,
            'jenis_ruang' => 'admin_pelapor',
            'status_ruang'=> 'aktif',
        ]);

        // Catat riwayat status awal
        $riwayatModel = new RiwayatStatusModel();
        $riwayatModel->catat(
            (int) $idLaporan,
            null,
            null,
            'baru',
            'Laporan diterima melalui Ruang Aman Kampus. ID tiket telah dikirimkan ke email pelapor.',
            'Submit otomatis publik'
        );

        // Log notifikasi pengiriman ID tiket ke email
        $notifModel = new NotifikasiModel();
        $notifModel->catat(
            (int) $idLaporan,
            'LAPORAN_DITERIMA',
            'email',
            $input['email_pelapor'],
            "Laporan Anda berhasil diterima dengan nomor tiket {$nomorTiket}. "
            . 'Simpan nomor tiket ini untuk memantau perkembangan laporan Anda.',
            'Menunggu' // pengiriman email nyata butuh SMTP
        );

        $db->transComplete();

        if (! $db->transStatus()) {
            return $this->failServerError('Transaksi database gagal.');
        }

        return $this->respondCreated([
            'status'       => 'success',
            'message'      => 'Laporan berhasil dikirim. Simpan nomor tiket untuk pelacakan.',
            'nomor_tiket'  => $nomorTiket,
            'kode_verifikasi_akses' => $kodeVerif,
            'catatan'      => 'ID tiket telah dicatat untuk pengiriman ke email Anda.',
        ]);
    }

    // ----------------------------------------------------------------
    // GET /api/v1/laporan/lacak/{nomor_tiket}  (publik)
    // ----------------------------------------------------------------
    public function lacak(string $nomorTiket)
    {
        // Verifikasi akses via no HP (dikirim di header X-Kode-Akses atau query param)
        $noHpInput = $this->request->getHeaderLine('X-Kode-Akses')
            ?: $this->request->getGet('no_hp');

        if (! $noHpInput) {
            return $this->failValidationErrors('Nomor handphone verifikasi diperlukan (header X-Kode-Akses atau query no_hp).');
        }

        helper('enkripsi');

        $laporanModel = new LaporanModel();
        $laporan = $laporanModel
            ->select('id_laporan, nomor_tiket, peran_pelapor, jenis_kelamin, id_jenis_kejadian, '
                   . 'tanggal_kejadian, id_lokasi, status_laporan, no_hp_pelapor, created_at')
            ->where('nomor_tiket', $nomorTiket)
            ->first();

        if (! $laporan) {
            return $this->failNotFound('Nomor tiket tidak ditemukan.');
        }

        // Verifikasi no HP
        $noHpTersimpan = dekripsi_field($laporan['no_hp_pelapor']);
        $noHpBersih    = preg_replace('/\D/', '', $noHpInput);
        $tersimpanBersih = preg_replace('/\D/', '', $noHpTersimpan);

        if ($noHpBersih !== $tersimpanBersih) {
            return $this->failUnauthorized('Verifikasi gagal. Nomor handphone tidak sesuai.');
        }

        unset($laporan['no_hp_pelapor']);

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
    // GET /api/v1/laporan  (admin — butuh auth)
    // ----------------------------------------------------------------
    public function index()
    {
        $session = Services::session();
        $petugas = $session->get('ppks_petugas');

        $laporanModel = new LaporanModel();

        // Filter opsional
        $status = $this->request->getGet('status');
        $builder = $laporanModel->select(
            'id_laporan, nomor_tiket, peran_pelapor, jenis_kelamin, '
            . 'id_jenis_kejadian, tanggal_kejadian, status_laporan, created_at'
        );

        if ($status) {
            $builder->where('status_laporan', $status);
        }

        $laporan = $builder->orderBy('created_at', 'DESC')->findAll();

        return $this->respond([
            'status' => 'success',
            'total'  => count($laporan),
            'data'   => $laporan,
        ]);
    }

    // ----------------------------------------------------------------
    // GET /api/v1/laporan/{id}  (admin/pendamping — butuh auth)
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

        return $this->respond([
            'status' => 'success',
            'data'   => $laporan,
        ]);
    }

    // ----------------------------------------------------------------
    // PATCH /api/v1/laporan/{id}/status  (admin — butuh auth)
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
