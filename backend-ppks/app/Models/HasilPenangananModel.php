<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * HasilPenangananModel
 *
 * Tabel: hasil_penanganan
 * PK   : id_hasil
 * FK   : id_laporan (UNIQUE), id_admin
 */
class HasilPenangananModel extends Model
{
    protected $table         = 'hasil_penanganan';
    protected $primaryKey    = 'id_hasil';
    protected $returnType    = 'array';
    protected $useTimestamps  = true;
    protected $createdField   = 'tanggal_pencatatan';
    protected $updatedField   = 'updated_at';

    protected $allowedFields = [
        'id_laporan',
        'id_admin',
        'ringkasan_administratif',
        'rekomendasi_tindak_lanjut',
        'status_keputusan',
    ];

    public function getByLaporan(int $idLaporan): ?array
    {
        return $this->where('id_laporan', $idLaporan)->first();
    }
}
