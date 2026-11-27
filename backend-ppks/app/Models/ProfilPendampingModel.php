<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * ProfilPendampingModel
 *
 * Tabel: profil_pendamping
 * PK   : id_profil
 * FK   : id_petugas → petugas.id_petugas (UNIQUE)
 * Bidang: psikolog | hukum
 */
class ProfilPendampingModel extends Model
{
    protected $table         = 'profil_pendamping';
    protected $primaryKey    = 'id_profil';
    protected $returnType    = 'array';
    protected $useTimestamps  = true;
    protected $createdField   = 'created_at';
    protected $updatedField   = 'updated_at';

    protected $allowedFields = [
        'id_petugas',
        'bidang',
        'gelar_spesialisasi',
        'keahlian',
        'deskripsi_layanan',
        'kuota_maksimal',
        'is_tersedia',
    ];

    protected $validationRules = [
        'id_petugas' => 'required|integer',
        'bidang'     => 'required|in_list[psikolog,hukum]',
    ];

    public function getByPetugas(int $idPetugas): ?array
    {
        return $this->where('id_petugas', $idPetugas)->first();
    }

    public function getByBidang(string $bidang): array
    {
        return $this->where('bidang', $bidang)->where('is_tersedia', 1)->findAll();
    }
}
