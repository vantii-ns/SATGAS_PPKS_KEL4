<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * LampiranBuktiModel
 *
 * Tabel: lampiran_bukti
 * PK   : id_lampiran
 * FK   : id_laporan
 */
class LampiranBuktiModel extends Model
{
    protected $table         = 'lampiran_bukti';
    protected $primaryKey    = 'id_lampiran';
    protected $returnType    = 'array';
    protected $useTimestamps  = false;

    protected $allowedFields = [
        'id_laporan',
        'nama_file_asli',
        'file_path',
        'tipe_mime',
        'ukuran_bytes',
        'status_unggah',
        'uploaded_at',
    ];

    public function getByLaporan(int $idLaporan): array
    {
        return $this->where('id_laporan', $idLaporan)->findAll();
    }
}
