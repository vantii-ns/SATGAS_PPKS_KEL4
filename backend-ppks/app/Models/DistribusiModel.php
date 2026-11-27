<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * DistribusiModel
 *
 * Tabel: distribusi_rujukan
 * PK   : id_penugasan
 * FK   : id_laporan, id_admin_pengirim, id_petugas_tujuan
 * Bidang: psikolog | hukum
 */
class DistribusiModel extends Model
{
    protected $table         = 'distribusi_rujukan';
    protected $primaryKey    = 'id_penugasan';
    protected $returnType    = 'array';
    protected $useTimestamps  = true;
    protected $createdField   = 'tanggal_penugasan';
    protected $updatedField   = 'updated_at';

    protected $allowedFields = [
        'id_laporan',
        'id_admin_pengirim',
        'bidang_rujukan',
        'unit_tujuan',
        'id_petugas_tujuan',
        'instruksi_penugasan',
        'status_penugasan',
    ];

    protected $validationRules = [
        'id_laporan'       => 'required|integer',
        'id_admin_pengirim'=> 'required|integer',
        'bidang_rujukan'   => 'required|in_list[psikolog,hukum]',
        'id_petugas_tujuan'=> 'required|integer',
    ];

    public function getByLaporan(int $idLaporan): array
    {
        return $this->where('id_laporan', $idLaporan)->findAll();
    }

    public function getAktifByPendamping(int $idPetugas): array
    {
        return $this
            ->where('id_petugas_tujuan', $idPetugas)
            ->whereIn('status_penugasan', ['ditugaskan', 'aktif'])
            ->findAll();
    }

    // Semua kasus yang ditugaskan ke seorang pendamping (join laporan + pendampingan)
    public function getKasusPendamping(int $idPetugas): array
    {
        $db = \Config\Database::connect();
        return $db->table('distribusi_rujukan dr')
            ->select('dr.*, l.nomor_tiket, l.status_laporan, l.tanggal_kejadian, l.jenis_kelamin,
                      mj.nama_jenis, l.created_at AS laporan_dibuat,
                      p.id_pendampingan, p.status_sesi, p.jenis_sesi, p.bidang_layanan,
                      rc.id_ruang AS id_ruang_chat')
            ->join('laporan l', 'l.id_laporan = dr.id_laporan')
            ->join('master_jenis_kejadian mj', 'mj.id_jenis_kejadian = l.id_jenis_kejadian', 'left')
            ->join('pendampingan p', 'p.id_penugasan = dr.id_penugasan', 'left')
            ->join('ruang_chat rc', 'rc.id_penugasan = dr.id_penugasan AND rc.status_ruang = "aktif"', 'left')
            ->where('dr.id_petugas_tujuan', $idPetugas)
            ->whereIn('dr.status_penugasan', ['ditugaskan', 'aktif', 'selesai'])
            ->orderBy('dr.tanggal_penugasan', 'DESC')
            ->get()
            ->getResultArray();
    }
}
