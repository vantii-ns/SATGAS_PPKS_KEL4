<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * MasterLokasiKampusModel
 *
 * Tabel: master_lokasi_kampus
 * PK   : id_lokasi
 *
 * Kolom aktual (tidak ada kolom 'kampus'):
 *   id_lokasi, nama_area, kategori_zona,
 *   koordinat_agregat_lat, koordinat_agregat_lng,
 *   keterangan_zona, is_active
 */
class MasterLokasiKampusModel extends Model
{
    protected $table         = 'master_lokasi_kampus';
    protected $primaryKey    = 'id_lokasi';
    protected $returnType    = 'array';
    protected $useTimestamps  = false;

    protected $allowedFields = [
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
            ->select('id_lokasi, nama_area, kategori_zona, koordinat_agregat_lat, koordinat_agregat_lng, keterangan_zona')
            ->where('is_active', 1)
            ->orderBy('nama_area', 'ASC')
            ->findAll();
    }
}
