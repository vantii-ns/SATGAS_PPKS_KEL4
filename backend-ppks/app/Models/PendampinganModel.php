<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * PendampinganModel
 *
 * Tabel: pendampingan
 * PK   : id_pendampingan
 * FK   : id_penugasan, id_laporan, id_pendamping
 *
 * Jenis sesi berbeda berdasarkan bidang_layanan:
 *   psikolog : Konseling awal / Dukungan emosional / Rencana rasa aman
 *   hukum    : Konsultasi hak / Pendampingan prosedur / Advokasi
 */
class PendampinganModel extends Model
{
    protected $table         = 'pendampingan';
    protected $primaryKey    = 'id_pendampingan';
    protected $returnType    = 'array';
    protected $useTimestamps  = true;
    protected $createdField   = 'created_at';
    protected $updatedField   = 'updated_at';

    protected $allowedFields = [
        'id_penugasan',
        'id_laporan',
        'id_pendamping',
        'bidang_layanan',
        'jenis_sesi',
        'status_sesi',
        'persetujuan_sesi_at',
        'mulai_at',
        'selesai_at',
    ];

    protected $validationRules = [
        'id_penugasan'  => 'required|integer',
        'id_laporan'    => 'required|integer',
        'id_pendamping' => 'required|integer',
        'bidang_layanan'=> 'required|in_list[psikolog,hukum]',
        'jenis_sesi'    => 'required|min_length[3]',
    ];

    // Ambil pendampingan berdasarkan penugasan
    public function getByPenugasan(int $idPenugasan): ?array
    {
        return $this->where('id_penugasan', $idPenugasan)->first();
    }

    // Ambil pendampingan aktif milik pendamping login
    public function getAktifByPendamping(int $idPendamping): array
    {
        return $this
            ->where('id_pendamping', $idPendamping)
            ->whereIn('status_sesi', ['belum_dimulai', 'berlangsung'])
            ->findAll();
    }

    // Validasi selesai_at >= mulai_at
    public function validasiWaktuSelesai(int $idPendampingan, string $selesaiAt): bool
    {
        $row = $this->find($idPendampingan);
        if (! $row || empty($row['mulai_at'])) return false;

        return strtotime($selesaiAt) >= strtotime($row['mulai_at']);
    }

    // Cek apakah semua rujukan aktif pada laporan sudah selesai
    public function semuaRujukanSelesai(int $idLaporan): bool
    {
        $total  = $this->where('id_laporan', $idLaporan)->countAllResults();
        $selesai = $this->where('id_laporan', $idLaporan)->where('status_sesi', 'selesai')->countAllResults();
        return $total > 0 && $total === $selesai;
    }
}
