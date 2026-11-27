<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * AuditAktivitasModel
 *
 * Tabel: audit_aktivitas
 * PK   : id_audit
 * FK   : id_petugas (nullable), id_laporan (nullable)
 */
class AuditAktivitasModel extends Model
{
    protected $table         = 'audit_aktivitas';
    protected $primaryKey    = 'id_audit';
    protected $returnType    = 'array';
    protected $useTimestamps  = false;

    protected $allowedFields = [
        'id_petugas',
        'id_laporan',
        'jenis_aktivitas',
        'target_tabel',
        'target_id',
        'keterangan',
        'ip_address',
        'created_at',
    ];

    // Catat aktivitas — shortcut method
    public function catat(
        ?int $idPetugas,
        ?int $idLaporan,
        string $jenisAktivitas,
        string $keterangan,
        ?string $targetTabel = null,
        ?int $targetId = null,
        ?string $ipAddress = null
    ): void {
        $this->insert([
            'id_petugas'     => $idPetugas,
            'id_laporan'     => $idLaporan,
            'jenis_aktivitas'=> $jenisAktivitas,
            'target_tabel'   => $targetTabel,
            'target_id'      => $targetId,
            'keterangan'     => $keterangan,
            'ip_address'     => $ipAddress,
            'created_at'     => date('Y-m-d H:i:s'),
        ]);
    }

    public function getByLaporan(int $idLaporan): array
    {
        return $this
            ->where('id_laporan', $idLaporan)
            ->orderBy('created_at', 'DESC')
            ->findAll();
    }
}
