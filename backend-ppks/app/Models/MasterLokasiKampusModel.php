<?php

namespace App\Models;

use CodeIgniter\Model;

class MasterLokasiKampusModel extends Model
{
    protected $table         = 'master_lokasi_kampus';
    protected $primaryKey    = 'id_lokasi';
    protected $returnType    = 'array';
    protected $allowedFields = [
        'nama_area', 'kategori_zona', 'koordinat_agregat_lat', 
        'koordinat_agregat_lng', 'keterangan_zona', 'is_active'
    ];
}