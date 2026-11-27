<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * CatatanSesiModel
 *
 * Tabel: catatan_pendampingan
 * PK   : id_catatan
 * FK   : id_pendampingan, id_penugasan, id_laporan, id_petugas
 *
 * Catatan ini bersifat RAHASIA (akses_terbatas = 1).
 * Psikolog hanya melihat 'Catatan Psikolog',
 * Pendamping hukum hanya melihat 'Catatan Hukum'.
 */
class CatatanSesiModel extends Model
{
    protected $table         = 'catatan_pendampingan';
    protected $primaryKey    = 'id_catatan';
    protected $returnType    = 'array';
    protected $useTimestamps  = false;

    protected $allowedFields = [
        'id_pendampingan',
        'id_penugasan',
        'id_laporan',
        'id_petugas',
        'kategori_catatan',
        'tanggal_pendampingan',
        'resume_rahasia',
        'hasil_progres',
        'rencana_tindak_lanjut',
        'jadwal_tindak_lanjut',
        'akses_terbatas',
        'created_at',
    ];

    protected $validationRules = [
        'id_pendampingan'   => 'required|integer',
        'id_penugasan'      => 'required|integer',
        'id_laporan'        => 'required|integer',
        'id_petugas'        => 'required|integer',
        'kategori_catatan'  => 'required|in_list[Catatan Psikolog,Catatan Hukum,Dampingan Tambahan]',
        'tanggal_pendampingan' => 'required|valid_date[Y-m-d]',
        'resume_rahasia'    => 'required|min_length[10]',
    ];

    // Ambil catatan sesuai bidang pendamping — terisolasi ketat
    public function getBySesiAndPetugas(int $idPendampingan, int $idPetugas, string $kategori): array
    {
        return $this
            ->where('id_pendampingan', $idPendampingan)
            ->where('id_petugas', $idPetugas)
            ->where('kategori_catatan', $kategori)
            ->orderBy('tanggal_pendampingan', 'DESC')
            ->findAll();
    }
}
