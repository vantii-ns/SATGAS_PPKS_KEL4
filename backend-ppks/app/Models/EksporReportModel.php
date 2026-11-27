<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * EksporReportModel
 *
 * Tabel: ekspor_report
 * PK   : id_ekspor
 * FK   : id_admin → petugas
 *
 * Log setiap aksi ekspor report (anonimisasi wajib = true).
 */
class EksporReportModel extends Model
{
    protected $table         = 'ekspor_report';
    protected $primaryKey    = 'id_ekspor';
    protected $returnType    = 'array';
    protected $useTimestamps  = false;

    protected $allowedFields = [
        'id_admin',
        'periode_mulai',
        'periode_selesai',
        'format_ekspor',
        'anonimisasi',
        'nama_file',
        'total_data',
        'created_at',
    ];

    protected $validationRules = [
        'id_admin'       => 'required|integer',
        'periode_mulai'  => 'required|valid_date[Y-m-d]',
        'periode_selesai'=> 'required|valid_date[Y-m-d]',
        'format_ekspor'  => 'required|in_list[PDF,XLSX]',
        'anonimisasi'    => 'required',
    ];

    public function catatEkspor(array $data): int
    {
        $data['created_at'] = date('Y-m-d H:i:s');
        $this->insert($data);
        return (int) $this->insertID();
    }

    public function getByAdmin(int $idAdmin): array
    {
        return $this->where('id_admin', $idAdmin)->orderBy('created_at', 'DESC')->findAll();
    }
}
