<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * NotifikasiModel
 *
 * Tabel: riwayat_notifikasi
 * PK   : id_notifikasi
 * FK   : id_laporan
 *
 * Event: LAPORAN_DITERIMA | PERUBAHAN_STATUS | PENUGASAN_PENDAMPING | PESAN_BARU
 */
class NotifikasiModel extends Model
{
    protected $table         = 'riwayat_notifikasi';
    protected $primaryKey    = 'id_notifikasi';
    protected $returnType    = 'array';
    protected $useTimestamps  = false;

    protected $allowedFields = [
        'id_laporan',
        'pemicu_event',
        'kanal',
        'tujuan_kontak',
        'pesan_notifikasi',
        'status_pengiriman',
        'created_at',
    ];

    protected $validationRules = [
        'id_laporan'      => 'required|integer',
        'pemicu_event'    => 'required|in_list[LAPORAN_DITERIMA,PERUBAHAN_STATUS,PENUGASAN_PENDAMPING,PESAN_BARU]',
        'kanal'           => 'required|in_list[email,whatsapp]',
        'tujuan_kontak'   => 'required',
        'pesan_notifikasi'=> 'required',
    ];

    // Catat notifikasi — saat ini hanya logging, pengiriman nyata butuh SMTP/WA gateway
    public function catat(
        int $idLaporan,
        string $event,
        string $kanal,
        string $tujuan,
        string $pesan,
        string $status = 'Menunggu'
    ): void {
        $this->insert([
            'id_laporan'       => $idLaporan,
            'pemicu_event'     => $event,
            'kanal'            => $kanal,
            'tujuan_kontak'    => $tujuan,
            'pesan_notifikasi' => $pesan,
            'status_pengiriman'=> $status,
            'created_at'       => date('Y-m-d H:i:s'),
        ]);
    }

    public function getByLaporan(int $idLaporan): array
    {
        return $this->where('id_laporan', $idLaporan)->orderBy('created_at', 'DESC')->findAll();
    }
}
