<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * FaqBantuanModel
 *
 * Tabel: faq_bantuan
 * PK   : id_faq
 */
class FaqBantuanModel extends Model
{
    protected $table         = 'faq_bantuan';
    protected $primaryKey    = 'id_faq';
    protected $returnType    = 'array';
    protected $useTimestamps  = false;

    protected $allowedFields = [
        'pertanyaan',
        'jawaban',
        'urutan',
        'is_active',
    ];

    public function getAktif(): array
    {
        return $this->where('is_active', 1)->orderBy('urutan', 'ASC')->findAll();
    }
}
