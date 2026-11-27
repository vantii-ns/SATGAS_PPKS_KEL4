<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * ArtikelPanduanModel
 *
 * Tabel: artikel_panduan
 * PK   : id_artikel
 */
class ArtikelPanduanModel extends Model
{
    protected $table         = 'artikel_panduan';
    protected $primaryKey    = 'id_artikel';
    protected $returnType    = 'array';
    protected $useTimestamps  = true;
    protected $createdField   = 'created_at';
    protected $updatedField   = false;

    protected $allowedFields = [
        'slug',
        'judul',
        'kategori_topik',
        'ringkasan',
        'konten_lengkap',
        'is_published',
    ];

    public function getPublished(): array
    {
        return $this
            ->select('id_artikel, slug, judul, kategori_topik, ringkasan, created_at')
            ->where('is_published', 1)
            ->orderBy('created_at', 'DESC')
            ->findAll();
    }

    public function getBySlug(string $slug): ?array
    {
        return $this->where('slug', $slug)->where('is_published', 1)->first();
    }
}
