<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * VerifikasiModel
 *
 * Tabel: verifikasi_laporan
 * PK   : id_verifikasi
 * FK   : id_laporan, id_admin
 */
class VerifikasiModel extends Model
{
    protected $table         = 'verifikasi_laporan';
    protected $primaryKey    = 'id_verifikasi';
    protected $returnType    = 'array';
    protected $useTimestamps  = false;

    protected $allowedFields = [
        'id_laporan',
        'id_admin',
        'hasil_verifikasi',
        'catatan_verifikasi',
        'waktu_verifikasi',
    ];

    protected $validationRules = [
        'id_laporan'       => 'required|integer',
        'id_admin'         => 'required|integer',
        'hasil_verifikasi' => 'required|in_list[Terverifikasi,Perlu Klarifikasi,Tidak Memenuhi Kriteria]',
    ];

    public function getByLaporan(int $idLaporan): ?array
    {
        return $this->where('id_laporan', $idLaporan)->first();
    }
}
