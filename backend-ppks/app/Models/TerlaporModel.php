<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * TerlaporModel
 *
 * Tabel: terlapor
 * PK   : id_terlapor
 * FK   : id_laporan → laporan.id_laporan
 *
 * Satu laporan bisa punya lebih dari satu terlapor.
 * Minimal 1 terlapor wajib ada saat laporan dikirim.
 */
class TerlaporModel extends Model
{
    protected $table         = 'terlapor';
    protected $primaryKey    = 'id_terlapor';
    protected $returnType    = 'array';
    protected $useTimestamps  = true;
    protected $createdField   = 'created_at';
    protected $updatedField   = 'updated_at';

    protected $allowedFields = [
        'id_laporan',
        'kategori_terlapor',
        'jenis_kelamin_terlapor',
        'identitas_diketahui',
        'deskripsi_tambahan',
    ];

    protected $validationRules = [
        'id_laporan'             => 'required|integer',
        'kategori_terlapor'      => 'required|in_list[mahasiswa,dosen,tendik,lainnya,tidak_diketahui]',
        'jenis_kelamin_terlapor' => 'required|in_list[perempuan,laki_laki,tidak_diketahui]',
        'identitas_diketahui'    => 'required|min_length[3]',
    ];

    // Ambil semua terlapor milik satu laporan
    public function getByLaporan(int $idLaporan): array
    {
        return $this->where('id_laporan', $idLaporan)->findAll();
    }

    // Simpan array terlapor sekaligus (batch insert)
    public function simpanBatch(int $idLaporan, array $listTerlapor): bool
    {
        $rows = [];
        foreach ($listTerlapor as $t) {
            $rows[] = [
                'id_laporan'             => $idLaporan,
                'kategori_terlapor'      => $t['kategori_terlapor']      ?? 'tidak_diketahui',
                'jenis_kelamin_terlapor' => $t['jenis_kelamin_terlapor'] ?? 'tidak_diketahui',
                'identitas_diketahui'    => $t['identitas_diketahui']    ?? '-',
                'deskripsi_tambahan'     => $t['deskripsi_tambahan']     ?? null,
            ];
        }
        return $this->insertBatch($rows) !== false;
    }
}
