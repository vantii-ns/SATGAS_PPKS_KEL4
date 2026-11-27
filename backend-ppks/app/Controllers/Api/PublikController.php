<?php

namespace App\Controllers\Api;

use CodeIgniter\RESTful\ResourceController;
use App\Models\MasterJenisKejadianModel;
use App\Models\MasterLokasiKampusModel;

class PublikController extends ResourceController
{
    protected $format = 'json';

    public function formOptions()
    {
        $jenisModel  = new MasterJenisKejadianModel();
        $lokasiModel = new MasterLokasiKampusModel();

        $jenisKejadian = $jenisModel
            ->select('id_jenis_kejadian, kode_jenis, nama_jenis, deskripsi_singkat, dasar_hukum')
            ->where('is_active', 1)
            ->findAll();

        $lokasiKampus = $lokasiModel
            ->select('id_lokasi, nama_area, kategori_zona, koordinat_agregat_lat, koordinat_agregat_lng')
            ->where('is_active', 1)
            ->findAll();

        return $this->respond([
            'status'  => 'success',
            'message' => 'Data opsi formulir berhasil dimuat.',
            'data'    => [
                'jenis_kejadian' => $jenisKejadian,
                'lokasi_kampus'  => $lokasiKampus,
            ],
        ]);
    }
}