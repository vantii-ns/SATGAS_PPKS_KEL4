<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * PesanChatModel
 *
 * Tabel: pesan_chat_privat
 * PK   : id_pesan
 * FK   : id_ruang â†’ ruang_chat, id_laporan, id_petugas_pengirim
 */
class PesanChatModel extends Model
{
    protected $table         = 'pesan_chat_privat';
    protected $primaryKey    = 'id_pesan';
    protected $returnType    = 'array';
    protected $useTimestamps  = false;
    protected $createdField   = 'created_at';
    protected $updatedField   = '';

    protected $allowedFields = [
        'id_ruang',
        'id_laporan',
        'peran_pengirim',
        'id_petugas_pengirim',
        'nama_tampilan_pengirim',
        'isi_pesan',
        'lampiran_path',
        'status_pesan',
        'is_read',
    ];

    protected $validationRules = [
        'id_ruang'  => 'required|integer',
        'id_laporan'=> 'required|integer',
        'peran_pengirim' => 'required|in_list[pelapor,admin,pendamping]',
        'isi_pesan' => 'required|min_length[1]',
    ];

    // Ambil pesan dalam ruang, dengan search isi pesan opsional
    public function getPesan(int $idRuang, ?string $search = null, int $limit = 200): array
    {
        return $this->getPesanDiRuang([$idRuang], $search, $limit);
    }

    public function getPesanDiRuang(array $idRuang, ?string $search = null, int $limit = 200): array
    {
        if ($idRuang === []) {
            return [];
        }

        $builder = $this->whereIn('id_ruang', $idRuang);
        if ($search) {
            $builder = $builder->like('isi_pesan', $search);
        }
        return $builder->orderBy('created_at', 'ASC')
            ->orderBy('id_pesan', 'ASC')
            ->findAll($limit);
    }

    // Tandai semua pesan terkait sudah dibaca
    public function tandaiDibaca(int $idRuang, string $peranPembaca): bool
    {
        return $this->tandaiDibacaDiRuang([$idRuang], $peranPembaca);
    }

    public function tandaiDibacaDiRuang(array $idRuang, string $peranPembaca): bool
    {
        if ($idRuang === []) {
            return false;
        }

        return $this->whereIn('id_ruang', $idRuang)
            ->where('peran_pengirim !=', $peranPembaca)
            ->where('is_read', 0)
            ->update(null, ['is_read' => 1]);
    }

    public function countUnread(int $idRuang, string $peranPembaca): int
    {
        return $this->where('id_ruang', $idRuang)
            ->where('peran_pengirim !=', $peranPembaca)
            ->where('is_read', 0)
            ->countAllResults();
    }
}
