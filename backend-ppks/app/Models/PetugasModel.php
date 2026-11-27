<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * PetugasModel
 *
 * Tabel: petugas
 * PK   : id_petugas
 * Role : admin | pendamping
 */
class PetugasModel extends Model
{
    protected $table         = 'petugas';
    protected $primaryKey    = 'id_petugas';
    protected $returnType    = 'array';
    protected $useTimestamps  = true;
    protected $createdField   = 'created_at';
    protected $updatedField   = 'updated_at';

    protected $allowedFields = [
        'nama_lengkap',
        'jenis_kelamin',
        'email',
        'username',
        'password_hash',
        'role',
        'unit_kerja',
        'no_hp',
        'is_active',
    ];

    protected $hidden = ['password_hash'];

    protected $validationRules = [
        'nama_lengkap'  => 'required|min_length[3]',
        'jenis_kelamin' => 'required|in_list[perempuan,laki_laki,tidak_menyebutkan]',
        'email'         => 'required|valid_email|is_unique[petugas.email,id_petugas,{id_petugas}]',
        'username'      => 'required|min_length[4]|is_unique[petugas.username,id_petugas,{id_petugas}]',
        'role'          => 'required|in_list[admin,pendamping]',
    ];

    // Login: cari petugas aktif berdasarkan username/email
    public function findByCredential(string $identifier): ?array
    {
        return $this
            ->where('is_active', 1)
            ->groupStart()
                ->where('username', $identifier)
                ->orWhere('email', $identifier)
            ->groupEnd()
            ->first();
    }

    // Ambil petugas dengan profil_pendamping (untuk role pendamping)
    public function getWithProfil(int $idPetugas): ?array
    {
        $db = \Config\Database::connect();
        return $db->table('petugas p')
            ->select('p.*, pp.id_profil, pp.bidang, pp.gelar_spesialisasi, pp.keahlian, pp.deskripsi_layanan, pp.kuota_maksimal, pp.is_tersedia')
            ->join('profil_pendamping pp', 'pp.id_petugas = p.id_petugas', 'left')
            ->where('p.id_petugas', $idPetugas)
            ->get()
            ->getRowArray();
    }

    // Semua pendamping aktif berdasarkan bidang
    public function getPendampingByBidang(string $bidang): array
    {
        $db = \Config\Database::connect();
        return $db->table('petugas p')
            ->select('p.id_petugas, p.nama_lengkap, p.jenis_kelamin, p.unit_kerja, pp.bidang, pp.gelar_spesialisasi, pp.is_tersedia')
            ->join('profil_pendamping pp', 'pp.id_petugas = p.id_petugas')
            ->where('p.role', 'pendamping')
            ->where('p.is_active', 1)
            ->where('pp.bidang', $bidang)
            ->where('pp.is_tersedia', 1)
            ->get()
            ->getResultArray();
    }
}
