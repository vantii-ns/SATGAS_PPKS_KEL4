<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * LampiranBuktiModel
 *
 * Tabel: lampiran_bukti
 * Kolom aktual: id_lampiran, id_laporan, nama_file_asli,
 *               nama_file_simpan, mime_type, ukuran_bytes,
 *               path_relatif, created_at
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
        'nama_file_simpan',
        'mime_type',
        'ukuran_bytes',
        'path_relatif',
    ];

    public function getByLaporan(int $idLaporan): array
    {
        return $this
            ->select('id_lampiran, nama_file_asli, mime_type, ukuran_bytes, path_relatif, created_at')
            ->where('id_laporan', $idLaporan)
            ->findAll();
    }
}
