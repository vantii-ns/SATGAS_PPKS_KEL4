<?php

namespace App\Controllers\Api\V1;

use CodeIgniter\RESTful\ResourceController;
use App\Models\LaporanModel;
use App\Models\EksporReportModel;
use App\Models\AuditAktivitasModel;
use Config\Services;

/**
 * StatistikController
 *
 * GET  /api/v1/statistik/dashboard        – distribusi status + tren bulanan
 * POST /api/v1/statistik/report/ekspor    – log ekspor report (rentang tanggal fleksibel)
 */
class StatistikController extends ResourceController
{
    protected $format = 'json';

    // ----------------------------------------------------------------
    // GET /api/v1/statistik/dashboard  (admin)
    // ----------------------------------------------------------------
    public function dashboard()
    {
        $laporanModel = new LaporanModel();

        $distribusi = $laporanModel->distribusiStatus();
        $tren       = $laporanModel->trenBulanan(6);

        // Hitung total "Dalam Proses" = terverifikasi + ditugaskan + dalam_pendampingan
        $dalamProses = ($distribusi['terverifikasi'] ?? 0)
                     + ($distribusi['ditugaskan'] ?? 0)
                     + ($distribusi['dalam_pendampingan'] ?? 0);

        $total = array_sum($distribusi);

        return $this->respond([
            'status' => 'success',
            'data'   => [
                'distribusi_status' => [
                    'baru'              => $distribusi['baru'] ?? 0,
                    'terverifikasi'     => $distribusi['terverifikasi'] ?? 0,
                    'ditugaskan'        => $distribusi['ditugaskan'] ?? 0,
                    'dalam_pendampingan'=> $distribusi['dalam_pendampingan'] ?? 0,
                    'selesai'           => $distribusi['selesai'] ?? 0,
                    // Agregat untuk dashboard card
                    '_baru'         => $distribusi['baru'] ?? 0,
                    '_dalam_proses' => $dalamProses,
                    '_selesai'      => $distribusi['selesai'] ?? 0,
                    '_total'        => $total,
                ],
                'tren_bulanan' => $tren,
            ],
        ]);
    }

    // ----------------------------------------------------------------
    // POST /api/v1/statistik/report/ekspor  (admin)
    // ----------------------------------------------------------------
    public function ekspor()
    {
        $session = Services::session();
        $petugas = $session->get('ppks_petugas');

        $input = $this->request->getJSON(true) ?? $this->request->getPost();

        if (empty($input['periode_mulai']) || empty($input['periode_selesai'])) {
            return $this->failValidationErrors('periode_mulai dan periode_selesai wajib diisi.');
        }

        if ($input['periode_mulai'] > $input['periode_selesai']) {
            return $this->failValidationErrors('periode_mulai tidak boleh setelah periode_selesai.');
        }

        $anonimisasi = $input['anonimisasi'] ?? true;
        if (! $anonimisasi) {
            return $this->failValidationErrors('anonimisasi harus true. Data sensitif tidak boleh diekspor.');
        }

        $format = strtoupper($input['format_ekspor'] ?? 'PDF');
        if (! in_array($format, ['PDF', 'XLSX'], true)) {
            return $this->failValidationErrors('format_ekspor harus PDF atau XLSX.');
        }

        // Ambil data laporan yang sudah dianonimisasi
        $laporanModel = new LaporanModel();
        $data = $laporanModel->getForEkspor($input['periode_mulai'], $input['periode_selesai']);

        $totalData = count($data);
        $namaFile  = 'report_ppks_'
            . str_replace('-', '', $input['periode_mulai']) . '_'
            . str_replace('-', '', $input['periode_selesai']) . '_'
            . date('YmdHis') . '.' . strtolower($format);

        // Catat log ekspor
        $eksporModel = new EksporReportModel();
        $idEkspor    = $eksporModel->catatEkspor([
            'id_admin'       => (int) $petugas['id_petugas'],
            'periode_mulai'  => $input['periode_mulai'],
            'periode_selesai'=> $input['periode_selesai'],
            'format_ekspor'  => $format,
            'anonimisasi'    => 1,
            'nama_file'      => $namaFile,
            'total_data'     => $totalData,
        ]);

        $auditModel = new AuditAktivitasModel();
        $auditModel->catat(
            (int) $petugas['id_petugas'],
            null,
            'ekspor_report',
            "Ekspor report periode {$input['periode_mulai']} s/d {$input['periode_selesai']}, total {$totalData} data.",
            'ekspor_report',
            $idEkspor,
            $this->request->getIPAddress()
        );

        return $this->respond([
            'status'     => 'success',
            'message'    => 'Log ekspor berhasil dicatat. Unduhan file memerlukan implementasi XLSX/PDF library.',
            'id_ekspor'  => $idEkspor,
            'nama_file'  => $namaFile,
            'total_data' => $totalData,
            'anonimisasi'=> true,
            'data_preview' => array_slice($data, 0, 5), // preview 5 baris pertama
        ]);
    }
}
