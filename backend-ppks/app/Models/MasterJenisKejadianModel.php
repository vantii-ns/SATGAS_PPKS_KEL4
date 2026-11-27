<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * MasterJenisKejadianModel
 *
 * Tabel: master_jenis_kejadian
 * PK   : id_jenis_kejadian
 */
class MasterJenisKejadianModel extends Model
{
    protected $table         = 'master_jenis_kejadian';
    protected $primaryKey    = 'id_jenis_kejadian';
    protected $returnType    = 'array';
    protected $useTimestamps  = false;

    protected $allowedFields = [
        'kode_jenis',
        'nama_jenis',
        'deskripsi_singkat',
        'dasar_hukum',
        'is_verified_resmi',
        'is_active',
    ];

    public function getAktif(): array
    {
        return $this
            ->select('id_jenis_kejadian, kode_jenis, nama_jenis, deskripsi_singkat, dasar_hukum')
            ->where('is_active', 1)
            ->orderBy('kode_jenis', 'ASC')
            ->findAll();
    }
}
