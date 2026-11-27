<?php

namespace App\Controllers\Api\V1;

use CodeIgniter\RESTful\ResourceController;
use App\Models\LaporanModel;
use App\Models\VerifikasiModel;
use App\Models\RiwayatStatusModel;
use App\Models\AuditAktivitasModel;
use Config\Services;

/**
 * VerifikasiController
 *
 * POST /api/v1/laporan/{id}/verifikasi  – verifikasi laporan (admin)
 */
class VerifikasiController extends ResourceController
{
    protected $format = 'json';

    public function verifikasi($id = null)
    {
        $session = Services::session();
        $petugas = $session->get('ppks_petugas');

        $input = $this->request->getJSON(true) ?? $this->request->getPost();

        $hasilVerif = $input['hasil_verifikasi'] ?? 'Terverifikasi';
        $valid      = ['Terverifikasi', 'Perlu Klarifikasi', 'Tidak Memenuhi Kriteria'];

        if (! in_array($hasilVerif, $valid, true)) {
            return $this->failValidationErrors('hasil_verifikasi tidak valid.');
        }

        $laporanModel = new LaporanModel();
        $laporan = $laporanModel->select('id_laporan, status_laporan')->find((int) $id);

        if (! $laporan) {
            return $this->failNotFound('Laporan tidak ditemukan.');
        }

        if ($laporan['status_laporan'] !== 'baru') {
            return $this->fail('Laporan sudah diverifikasi sebelumnya.', 409);
        }

        $db = \Config\Database::connect();
        $db->transStart();

        $verifModel = new VerifikasiModel();
        $verifModel->insert([
            'id_laporan'       => (int) $id,
            'id_admin'         => (int) $petugas['id_petugas'],
            'hasil_verifikasi' => $hasilVerif,
            'catatan_verifikasi'=> $input['catatan_verifikasi'] ?? null,
            'waktu_verifikasi' => date('Y-m-d H:i:s'),
        ]);

        $statusBaru = $hasilVerif === 'Terverifikasi' ? 'terverifikasi' : $laporan['status_laporan'];
        $laporanModel->update((int) $id, ['status_laporan' => $statusBaru]);

        $riwayatModel = new RiwayatStatusModel();
        $riwayatModel->catat(
            (int) $id,
            (int) $petugas['id_petugas'],
            $laporan['status_laporan'],
            $statusBaru,
            'Kronologi dan kelengkapan laporan telah diverifikasi oleh Administrator Satgas.',
            $input['catatan_verifikasi'] ?? null
        );

        $auditModel = new AuditAktivitasModel();
        $auditModel->catat(
            (int) $petugas['id_petugas'],
            (int) $id,
            'verifikasi',
            "Verifikasi laporan: {$hasilVerif}",
            'verifikasi_laporan',
            null,
            $this->request->getIPAddress()
        );

        $db->transComplete();

        if (! $db->transStatus()) {
            return $this->failServerError('Transaksi verifikasi gagal.');
        }

        return $this->respond([
            'status'  => 'success',
            'message' => "Laporan berhasil diverifikasi: {$hasilVerif}.",
        ]);
    }
}
