<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * RiwayatStatusModel
 *
 * Tabel: riwayat_status_laporan
 * PK   : id_riwayat
 * FK   : id_laporan, diubah_oleh → petugas
 *
 * Kolom keterangan: WAJIB — tampil ke pelapor di halaman lacak.
 * Kolom catatan_internal: opsional — hanya internal Satgas.
 */
class RiwayatStatusModel extends Model
{
    protected $table         = 'riwayat_status_laporan';
    protected $primaryKey    = 'id_riwayat';
    protected $returnType    = 'array';
    protected $useTimestamps  = false;

    protected $allowedFields = [
        'id_laporan',
        'diubah_oleh',
        'status_sebelumnya',
        'status_baru',
        'keterangan',
        'catatan_internal',
        'created_at',
    ];

    protected $validationRules = [
        'id_laporan'  => 'required|integer',
        'status_baru' => 'required|min_length[3]',
        'keterangan'  => 'required|min_length[5]',
    ];

    public function getByLaporan(int $idLaporan): array
    {
        return $this
            ->select('id_riwayat, status_sebelumnya, status_baru, keterangan, created_at')
            ->where('id_laporan', $idLaporan)
            ->orderBy('created_at', 'ASC')
            ->findAll();
    }

    // Hanya untuk publik (pelapor lacak) — tanpa catatan_internal
    public function getRiwayatPublik(int $idLaporan): array
    {
        return $this
            ->select('status_sebelumnya, status_baru, keterangan, created_at')
            ->where('id_laporan', $idLaporan)
            ->orderBy('created_at', 'ASC')
            ->findAll();
    }

    public function catat(
        int $idLaporan,
        ?int $idPetugas,
        ?string $statusSebelum,
        string $statusBaru,
        string $keterangan,
        ?string $catatanInternal = null
    ): int|false {
        $this->insert([
            'id_laporan'      => $idLaporan,
            'diubah_oleh'     => $idPetugas,
            'status_sebelumnya' => $statusSebelum,
            'status_baru'     => $statusBaru,
            'keterangan'      => $keterangan,
            'catatan_internal'=> $catatanInternal,
            'created_at'      => date('Y-m-d H:i:s'),
        ]);
        $id = $this->insertID();
        return $id ?: false;
    }
}
