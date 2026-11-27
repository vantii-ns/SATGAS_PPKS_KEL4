<?php

namespace App\Controllers\Api\V1;

use CodeIgniter\RESTful\ResourceController;
use App\Models\PendampinganModel;
use App\Models\DistribusiModel;
use App\Models\LaporanModel;
use App\Models\RuangChatModel;
use App\Models\CatatanSesiModel;
use App\Models\RiwayatStatusModel;
use App\Models\AuditAktivitasModel;
use Config\Services;

/**
 * PendampinganController
 *
 * GET  /api/v1/pendampingan/kasus-saya                           – kasus milik pendamping login
 * POST /api/v1/pendampingan/{id_penugasan}/mulai                 – mulai sesi pendampingan
 * POST /api/v1/pendampingan/{id_pendampingan}/catatan            – tambah catatan sesi
 * POST /api/v1/pendampingan/{id_pendampingan}/selesai            – selesaikan pendampingan
 */
class PendampinganController extends ResourceController
{
    protected $format = 'json';

    // ----------------------------------------------------------------
    // GET /api/v1/pendampingan/kasus-saya
    // ----------------------------------------------------------------
    public function kasusSaya()
    {
        $session  = Services::session();
        $petugas  = $session->get('ppks_petugas');

        $distribusiModel = new DistribusiModel();
        $kasus = $distribusiModel->getKasusPendamping((int) $petugas['id_petugas']);

        return $this->respond([
            'status' => 'success',
            'total'  => count($kasus),
            'data'   => $kasus,
        ]);
    }

    // ----------------------------------------------------------------
    // POST /api/v1/pendampingan/{id_penugasan}/mulai
    // ----------------------------------------------------------------
    public function mulai($idPenugasan = null)
    {
        $session = Services::session();
        $petugas = $session->get('ppks_petugas');

        $input = $this->request->getJSON(true) ?? $this->request->getPost();

        $pendampinganModel = new PendampinganModel();
        $sesi = $pendampinganModel->getByPenugasan((int) $idPenugasan);

        if (! $sesi) {
            return $this->failNotFound('Data pendampingan untuk penugasan ini tidak ditemukan.');
        }

        // Pastikan pendamping yang login adalah pemilik sesi
        if ((int) $sesi['id_pendamping'] !== (int) $petugas['id_petugas']) {
            return $this->failForbidden('Anda tidak berwenang memulai sesi ini.');
        }

        if ($sesi['status_sesi'] !== 'belum_dimulai') {
            return $this->fail('Sesi sudah dimulai atau telah selesai.', 409);
        }

        $now      = date('Y-m-d H:i:s');
        $jenisSesi= $input['jenis_sesi'] ?? $sesi['jenis_sesi'];

        $pendampinganModel->update($sesi['id_pendampingan'], [
            'status_sesi'          => 'berlangsung',
            'jenis_sesi'           => $jenisSesi,
            'persetujuan_sesi_at'  => $now,
            'mulai_at'             => $now,
        ]);

        // Update status penugasan
        $distribusiModel = new DistribusiModel();
        $distribusiModel->update((int) $idPenugasan, ['status_penugasan' => 'aktif']);

        // Ubah status laporan ke dalam_pendampingan
        $laporanModel = new LaporanModel();
        $laporan = $laporanModel->select('id_laporan, status_laporan')->find($sesi['id_laporan']);

        if ($laporan && $laporan['status_laporan'] === 'ditugaskan') {
            $laporanModel->update($sesi['id_laporan'], ['status_laporan' => 'dalam_pendampingan']);

            $riwayatModel = new RiwayatStatusModel();
            $riwayatModel->catat(
                $sesi['id_laporan'],
                (int) $petugas['id_petugas'],
                'ditugaskan',
                'dalam_pendampingan',
                "Sesi {$jenisSesi} telah dimulai bersama pendamping.",
                'Sesi dimulai dari menu Pendampingan'
            );
        }

        $auditModel = new AuditAktivitasModel();
        $auditModel->catat(
            (int) $petugas['id_petugas'],
            (int) $sesi['id_laporan'],
            'mulai_pendampingan',
            "Pendampingan bidang {$sesi['bidang_layanan']} dimulai. Jenis sesi: {$jenisSesi}.",
            'pendampingan',
            (int) $sesi['id_pendampingan'],
            $this->request->getIPAddress()
        );

        return $this->respond([
            'status'  => 'success',
            'message' => 'Pendampingan berhasil dimulai.',
            'mulai_at'=> $now,
        ]);
    }

    // ----------------------------------------------------------------
    // POST /api/v1/pendampingan/{id_pendampingan}/catatan
    // ----------------------------------------------------------------
    public function tambahCatatan($idPendampingan = null)
    {
        $session = Services::session();
        $petugas = $session->get('ppks_petugas');

        $input = $this->request->getJSON(true) ?? $this->request->getPost();

        $pendampinganModel = new PendampinganModel();
        $sesi = $pendampinganModel->find((int) $idPendampingan);

        if (! $sesi) {
            return $this->failNotFound('Sesi pendampingan tidak ditemukan.');
        }

        if ((int) $sesi['id_pendamping'] !== (int) $petugas['id_petugas']) {
            return $this->failForbidden('Anda tidak berwenang menambah catatan sesi ini.');
        }

        if ($sesi['status_sesi'] !== 'berlangsung') {
            return $this->fail('Catatan hanya dapat ditambahkan saat sesi berlangsung.', 409);
        }

        // Kategori catatan otomatis sesuai bidang pendamping
        $kategori = $sesi['bidang_layanan'] === 'psikolog' ? 'Catatan Psikolog' : 'Catatan Hukum';

        if (empty(trim($input['resume_rahasia'] ?? ''))) {
            return $this->failValidationErrors('Field resume_rahasia wajib diisi.');
        }

        $catatanModel = new CatatanSesiModel();
        $catatanModel->insert([
            'id_pendampingan'   => (int) $idPendampingan,
            'id_penugasan'      => $sesi['id_penugasan'],
            'id_laporan'        => $sesi['id_laporan'],
            'id_petugas'        => (int) $petugas['id_petugas'],
            'kategori_catatan'  => $kategori,
            'tanggal_pendampingan' => $input['tanggal_pendampingan'] ?? date('Y-m-d'),
            'resume_rahasia'    => $input['resume_rahasia'],
            'hasil_progres'     => $input['hasil_progres'] ?? null,
            'rencana_tindak_lanjut' => $input['rencana_tindak_lanjut'] ?? null,
            'jadwal_tindak_lanjut'  => $input['jadwal_tindak_lanjut'] ?? null,
            'akses_terbatas'    => 1,
            'created_at'        => date('Y-m-d H:i:s'),
        ]);

        return $this->respondCreated([
            'status'  => 'success',
            'message' => 'Catatan pendampingan berhasil disimpan.',
        ]);
    }

    // ----------------------------------------------------------------
    // POST /api/v1/pendampingan/{id_pendampingan}/selesai
    // ----------------------------------------------------------------
    public function selesai($idPendampingan = null)
    {
        $session = Services::session();
        $petugas = $session->get('ppks_petugas');

        $input = $this->request->getJSON(true) ?? $this->request->getPost();

        $pendampinganModel = new PendampinganModel();
        $sesi = $pendampinganModel->find((int) $idPendampingan);

        if (! $sesi) {
            return $this->failNotFound('Sesi pendampingan tidak ditemukan.');
        }

        if ((int) $sesi['id_pendamping'] !== (int) $petugas['id_petugas']) {
            return $this->failForbidden('Anda tidak berwenang menyelesaikan sesi ini.');
        }

        if ($sesi['status_sesi'] !== 'berlangsung') {
            return $this->fail('Sesi belum dimulai atau sudah selesai.', 409);
        }

        $selesaiAt = $input['selesai_at'] ?? date('Y-m-d H:i:s');

        // Validasi selesai_at >= mulai_at
        if (! $pendampinganModel->validasiWaktuSelesai((int) $idPendampingan, $selesaiAt)) {
            return $this->failValidationErrors('selesai_at tidak boleh lebih awal dari mulai_at.');
        }

        $db = \Config\Database::connect();
        $db->transStart();

        $pendampinganModel->update((int) $idPendampingan, [
            'status_sesi' => 'selesai',
            'selesai_at'  => $selesaiAt,
        ]);

        // Update status penugasan
        $distribusiModel = new DistribusiModel();
        $distribusiModel->update($sesi['id_penugasan'], ['status_penugasan' => 'selesai']);

        // Arsipkan ruang chat terkait penugasan ini
        $ruangModel = new RuangChatModel();
        $ruangList  = $ruangModel->where('id_penugasan', $sesi['id_penugasan'])->findAll();
        foreach ($ruangList as $r) {
            $ruangModel->arsipkan($r['id_ruang']);
        }

        // Jika semua rujukan aktif selesai, ubah status laporan ke selesai
        if ($pendampinganModel->semuaRujukanSelesai((int) $sesi['id_laporan'])) {
            $laporanModel = new LaporanModel();
            $laporanModel->update($sesi['id_laporan'], ['status_laporan' => 'selesai']);

            $riwayatModel = new RiwayatStatusModel();
            $riwayatModel->catat(
                $sesi['id_laporan'],
                (int) $petugas['id_petugas'],
                'dalam_pendampingan',
                'selesai',
                'Seluruh proses pendampingan telah selesai.',
                'Semua rujukan aktif telah diselesaikan'
            );
        }

        $auditModel = new AuditAktivitasModel();
        $auditModel->catat(
            (int) $petugas['id_petugas'],
            (int) $sesi['id_laporan'],
            'selesai_pendampingan',
            "Pendampingan bidang {$sesi['bidang_layanan']} selesai.",
            'pendampingan',
            (int) $idPendampingan,
            $this->request->getIPAddress()
        );

        $db->transComplete();

        if (! $db->transStatus()) {
            return $this->failServerError('Transaksi selesai pendampingan gagal.');
        }

        return $this->respond([
            'status'    => 'success',
            'message'   => 'Pendampingan berhasil diselesaikan.',
            'selesai_at'=> $selesaiAt,
        ]);
    }
}
