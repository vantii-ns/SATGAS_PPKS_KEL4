<?php

namespace App\Models;

use CodeIgniter\Model;

class MasterJenisKejadianModel extends Model
{
    protected $table         = 'master_jenis_kejadian';
    protected $primaryKey    = 'id_jenis_kejadian';
    protected $returnType    = 'array';
    protected $allowedFields = [
        'kode_jenis', 'nama_jenis', 'deskripsi_singkat', 
        'dasar_hukum', 'is_verified_resmi', 'is_active'
    ];
}