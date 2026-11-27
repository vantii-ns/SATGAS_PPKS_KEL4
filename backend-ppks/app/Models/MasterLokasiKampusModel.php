<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * MasterLokasiKampusModel
 *
 * Tabel: master_lokasi_kampus
 * PK   : id_lokasi
 */
class MasterLokasiKampusModel extends Model
{
    protected $table         = 'master_lokasi_kampus';
    protected $primaryKey    = 'id_lokasi';
    protected $returnType    = 'array';
    protected $useTimestamps  = false;

    protected $allowedFields = [
        'kampus',
        'nama_area',
        'kategori_zona',
        'koordinat_agregat_lat',
        'koordinat_agregat_lng',
        'keterangan_zona',
        'is_active',
    ];

    public function getAktif(): array
    {
        return $this
            ->select('id_lokasi, kampus, nama_area, kategori_zona, koordinat_agregat_lat, koordinat_agregat_lng, keterangan_zona')
            ->where('is_active', 1)
            ->orderBy('kampus', 'ASC')
            ->findAll();
    }
}
