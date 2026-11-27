<?php

namespace App\Controllers\Api\V1;

use CodeIgniter\RESTful\ResourceController;
use App\Models\LaporanModel;
use App\Models\DistribusiModel;
use App\Models\ProfilPendampingModel;
use App\Models\PendampinganModel;
use App\Models\RuangChatModel;
use App\Models\RiwayatStatusModel;
use App\Models\AuditAktivitasModel;
use App\Models\NotifikasiModel;
use Config\Services;

/**
 * RujukanController
 *
 * POST /api/v1/laporan/{id}/rujukan  – distribusi laporan ke pendamping (admin)
 *
 * Validasi:
 *  - bidang_rujukan = psikolog | hukum
 *  - id_petugas_tujuan harus punya profil_pendamping.bidang sesuai
 *  - Buat ruang_chat terpisah per bidang
 *  - Buat record pendampingan (status belum_dimulai)
 *  - Ubah status laporan ke ditugaskan
 */
class RujukanController extends ResourceController
{
    protected $format = 'json';

    public function rujukan($idLaporan = null)
    {
        $session = Services::session();
        $petugas = $session->get('ppks_petugas');

        $input = $this->request->getJSON(true) ?? $this->request->getPost();

        $bidang      = $input['bidang_rujukan']    ?? '';
        $idPendamping= $input['id_petugas_tujuan'] ?? null;
        $instruksi   = $input['instruksi_penugasan'] ?? null;
        $unitTujuan  = $input['unit_tujuan'] ?? null;
        $jenisSesi   = $input['jenis_sesi']  ?? ($bidang === 'psikolog' ? 'Konseling awal' : 'Konsultasi hak');

        // Validasi bidang
        if (! in_array($bidang, ['psikolog', 'hukum'], true)) {
            return $this->failValidationErrors('bidang_rujukan harus "psikolog" atau "hukum".');
        }

        if (! $idPendamping) {
            return $this->failValidationErrors('id_petugas_tujuan wajib diisi.');
        }

        // Validasi laporan exist & belum punya rujukan bidang yang sama
        $laporanModel = new LaporanModel();
        $laporan = $laporanModel->select('id_laporan, status_laporan')->find((int) $idLaporan);

        if (! $laporan) {
            return $this->failNotFound('Laporan tidak ditemukan.');
        }

        if (! in_array($laporan['status_laporan'], ['terverifikasi', 'ditugaskan'], true)) {
            return $this->fail(
                'Laporan harus berstatus terverifikasi atau ditugaskan sebelum dirujuk.',
                409
            );
        }

        // Validasi bidang profil_pendamping cocok
        $profilModel = new ProfilPendampingModel();
        $profil = $profilModel->getByPetugas((int) $idPendamping);

        if (! $profil || $profil['bidang'] !== $bidang) {
            return $this->failValidationErrors(
                "Pendamping yang dipilih tidak memiliki profil bidang '{$bidang}'."
            );
        }

        $db = \Config\Database::connect();
        $db->transStart();

        // Buat distribusi_rujukan
        $distribusiModel = new DistribusiModel();
        $distribusiModel->insert([
            'id_laporan'         => (int) $idLaporan,
            'id_admin_pengirim'  => (int) $petugas['id_petugas'],
            'bidang_rujukan'     => $bidang,
            'unit_tujuan'        => $unitTujuan,
            'id_petugas_tujuan'  => (int) $idPendamping,
            'instruksi_penugasan'=> $instruksi,
            'status_penugasan'   => 'ditugaskan',
        ]);
        $idPenugasan = (int) $db->insertID();

        // Buat ruang_chat khusus bidang ini
        $ruangModel = new RuangChatModel();
        $ruangModel->insert([
            'id_laporan'  => (int) $idLaporan,
            'id_penugasan'=> $idPenugasan,
            'jenis_ruang' => RuangChatModel::jenisFromBidang($bidang),
            'status_ruang'=> 'aktif',
        ]);

        // Buat record pendampingan (status belum_dimulai — dimulai dari tombol Mulai Pendampingan)
        $pendampinganModel = new PendampinganModel();
        $pendampinganModel->insert([
            'id_penugasan'  => $idPenugasan,
            'id_laporan'    => (int) $idLaporan,
            'id_pendamping' => (int) $idPendamping,
            'bidang_layanan'=> $bidang,
            'jenis_sesi'    => $jenisSesi,
            'status_sesi'   => 'belum_dimulai',
        ]);

        // Ubah status laporan ke ditugaskan
        $laporanModel->update((int) $idLaporan, ['status_laporan' => 'ditugaskan']);

        $riwayatModel = new RiwayatStatusModel();
        $riwayatModel->catat(
            (int) $idLaporan,
            (int) $petugas['id_petugas'],
            $laporan['status_laporan'],
            'ditugaskan',
            "Laporan dirujuk kepada pendamping bidang {$bidang}.",
            $instruksi
        );

        $auditModel = new AuditAktivitasModel();
        $auditModel->catat(
            (int) $petugas['id_petugas'],
            (int) $idLaporan,
            'distribusi',
            "Rujukan bidang {$bidang} ke petugas ID {$idPendamping}.",
            'distribusi_rujukan',
            $idPenugasan,
            $this->request->getIPAddress()
        );

        $notifModel = new NotifikasiModel();
        $notifModel->catat(
            (int) $idLaporan,
            'PENUGASAN_PENDAMPING',
            'email',
            'internal',
            "Laporan telah dirujuk kepada pendamping {$bidang}.",
            'Menunggu'
        );

        $db->transComplete();

        if (! $db->transStatus()) {
            return $this->failServerError('Transaksi rujukan gagal.');
        }

        return $this->respondCreated([
            'status'       => 'success',
            'message'      => "Laporan berhasil dirujuk ke pendamping bidang {$bidang}.",
            'id_penugasan' => $idPenugasan,
        ]);
    }
}
