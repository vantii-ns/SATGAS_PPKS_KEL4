<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * RuangChatModel
 *
 * Tabel: ruang_chat
 * PK   : id_ruang
 * FK   : id_laporan, id_penugasan
 *
 * Jenis ruang:
 *   admin_pelapor        → dibuat otomatis saat laporan masuk
 *   pendamping_psikolog  → dibuat saat rujukan bidang psikolog
 *   pendamping_hukum     → dibuat saat rujukan bidang hukum
 */
class RuangChatModel extends Model
{
    protected $table         = 'ruang_chat';
    protected $primaryKey    = 'id_ruang';
    protected $returnType    = 'array';
    protected $useTimestamps  = true;
    protected $createdField   = 'created_at';
    protected $updatedField   = 'updated_at';

    protected $allowedFields = [
        'id_laporan',
        'id_penugasan',
        'jenis_ruang',
        'status_ruang',
        'updated_at',
    ];

    protected $validationRules = [
        'id_laporan' => 'required|integer',
        'jenis_ruang'=> 'required|in_list[admin_pelapor,pendamping_psikolog,pendamping_hukum]',
    ];

    // Mapping bidang_rujukan → jenis_ruang
    public static function jenisFromBidang(string $bidang): string
    {
        return $bidang === 'psikolog' ? 'pendamping_psikolog' : 'pendamping_hukum';
    }

    public function getByLaporan(int $idLaporan): array
    {
        return $this->where('id_laporan', $idLaporan)->findAll();
    }

    public function getIdsByLaporan(int $idLaporan): array
    {
        return array_map(
            'intval',
            $this->select('id_ruang')->where('id_laporan', $idLaporan)->findColumn('id_ruang') ?: []
        );
    }

    public function getAktifByLaporan(int $idLaporan): array
    {
        return $this->where('id_laporan', $idLaporan)->where('status_ruang', 'aktif')->findAll();
    }

    // Ambil ruang chat dengan jumlah pesan belum dibaca (untuk sidebar admin/pendamping)
    public function getRuangDenganUnread(int $idPetugas, string $role): array
    {
        $db = \Config\Database::connect();

        $query = $db->table('ruang_chat rc')
            ->select('rc.*, l.nomor_tiket, l.status_laporan,
                      (SELECT COUNT(*) FROM pesan_chat_privat p
                       WHERE p.id_ruang = rc.id_ruang
                       AND p.is_read = 0
                       AND p.peran_pengirim != ?) AS unread_count')
            ->join('laporan l', 'l.id_laporan = rc.id_laporan')
            ->where('rc.status_ruang', 'aktif');

        if ($role === 'admin') {
            $query->whereIn('rc.jenis_ruang', ['admin_pelapor', 'pendamping_psikolog', 'pendamping_hukum']);
        } else {
            // Pendamping hanya akses ruang yang sesuai penugasannya
            $query->join('distribusi_rujukan dr', 'dr.id_laporan = rc.id_laporan AND dr.id_petugas_tujuan = ' . $idPetugas)
                  ->whereIn('rc.jenis_ruang', ['pendamping_psikolog', 'pendamping_hukum']);
        }

        return $query->orderBy('rc.updated_at', 'DESC')
                     ->get([$role === 'admin' ? 'admin' : 'pendamping'])
                     ->getResultArray();
    }

    // Arsipkan ruang setelah pendampingan selesai
    public function arsipkan(int $idRuang): bool
    {
        return $this->update($idRuang, ['status_ruang' => 'arsip']);
    }
}
