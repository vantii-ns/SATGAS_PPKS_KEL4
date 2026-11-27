<?php

namespace App\Controllers\Api\V1;

use CodeIgniter\RESTful\ResourceController;
use App\Models\MasterJenisKejadianModel;
use App\Models\MasterLokasiKampusModel;
use App\Models\ArtikelPanduanModel;
use App\Models\FaqBantuanModel;

/**
 * MasterController
 *
 * GET /api/v1/master/form-options  – jenis kejadian, lokasi, artikel, FAQ
 */
class MasterController extends ResourceController
{
    protected $format = 'json';

    public function formOptions()
    {
        $jenisModel  = new MasterJenisKejadianModel();
        $lokasiModel = new MasterLokasiKampusModel();
        $artikelModel= new ArtikelPanduanModel();
        $faqModel    = new FaqBantuanModel();

        return $this->respond([
            'status'  => 'success',
            'message' => 'Data opsi formulir berhasil dimuat.',
            'data'    => [
                'jenis_kejadian'  => $jenisModel->getAktif(),
                'lokasi_kampus'   => $lokasiModel->getAktif(),
                'artikel_panduan' => $artikelModel->getPublished(),
                'faq_bantuan'     => $faqModel->getAktif(),
            ],
        ]);
    }
}
