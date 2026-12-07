<?php

namespace App\Controllers\Api\V1;

use CodeIgniter\RESTful\ResourceController;
use App\Models\RuangChatModel;
use App\Models\PesanChatModel;
use App\Models\LaporanModel;
use Config\Services;

/**
 * ChatController
 *
 * GET  /api/v1/chat/ruang                               ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ daftar ruang chat (admin/pendamping)
 * GET  /api/v1/chat/ruang/{id_ruang}/pesan              ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ riwayat pesan (admin/pendamping)
 * POST /api/v1/chat/ruang/{id_ruang}/pesan              ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ kirim pesan baru (admin/pendamping)
 *
 * PUBLIC ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ diverifikasi tiket + no HP (header X-Kode-Akses):
 * GET  /api/v1/laporan/lacak/{nomor_tiket}/pesan        ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ riwayat pesan pelapor
 * POST /api/v1/laporan/lacak/{nomor_tiket}/pesan        ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ kirim pesan dari pelapor
 */
class ChatController extends ResourceController
{
    protected $format = 'json';

    // ----------------------------------------------------------------
    // GET /api/v1/chat/ruang
    // ----------------------------------------------------------------
    public function daftarRuang()
    {
        $session  = Services::session();
        $petugas  = $session->get('ppks_petugas');
        $role     = $petugas['role'];
        $idPetugas= (int) $petugas['id_petugas'];

        $searchTiket = $this->request->getGet('search') ?? '';
        $onlyUnread  = $this->request->getGet('unread') === '1';

        $db = \Config\Database::connect();
        $unreadRoomFilter = $role === 'admin'
            ? 'p.id_laporan = rc.id_laporan'
            : 'p.id_laporan = rc.id_laporan AND (p.id_ruang = rc.id_ruang OR pr.jenis_ruang = "admin_pelapor")';

        $builder = $db->table('ruang_chat rc')
            ->select('rc.id_ruang, rc.id_laporan, rc.jenis_ruang, rc.status_ruang, rc.updated_at,
                      l.nomor_tiket, l.status_laporan,
                      (SELECT COUNT(*) FROM pesan_chat_privat p
                       JOIN ruang_chat pr ON pr.id_ruang = p.id_ruang
                       WHERE ' . $unreadRoomFilter . '
                       AND p.is_read = 0
                       AND p.peran_pengirim NOT IN ("admin","pendamping")) AS unread_count')
            ->join('laporan l', 'l.id_laporan = rc.id_laporan')
            ->where('rc.status_ruang', 'aktif');

        if ($role === 'admin') {
            $builder->where('rc.jenis_ruang', 'admin_pelapor');
        } else {
            $builder->join('distribusi_rujukan dr',
                'dr.id_laporan = rc.id_laporan AND dr.id_petugas_tujuan = ' . $idPetugas)
                ->whereIn('rc.jenis_ruang', ['pendamping_psikolog', 'pendamping_hukum']);
        }

        if ($searchTiket) {
            $builder->like('l.nomor_tiket', $searchTiket);
        }

        if ($onlyUnread) {
            $builder->having('unread_count >', 0);
        }

        $ruang = $builder->orderBy('rc.updated_at', 'DESC')->get()->getResultArray();

        return $this->respond([
            'status' => 'success',
            'total'  => count($ruang),
            'data'   => $ruang,
        ]);
    }

    // ----------------------------------------------------------------
    // GET /api/v1/chat/ruang/{id_ruang}/pesan
    // ----------------------------------------------------------------
    public function pesanRuang($idRuang = null)
    {
        $session  = Services::session();
        $petugas  = $session->get('ppks_petugas');

        // Validasi akses ke ruang ini
        $ruangModel = new RuangChatModel();
        $ruang = $ruangModel->find((int) $idRuang);

        if (! $ruang) {
            return $this->failNotFound('Ruang chat tidak ditemukan.');
        }

        $this->checkRuangAccess($ruang, $petugas);

        $search = $this->request->getGet('search');

        $pesanModel = new PesanChatModel();
        $idRuangPesan = [(int) $idRuang];
        if ($petugas['role'] === 'admin') {
            $idRuangPesan = $ruangModel->getIdsByLaporan((int) $ruang['id_laporan']);
        } elseif ($ruang['jenis_ruang'] !== 'admin_pelapor') {
            $idRuangAdmin = (new RuangChatModel())
                ->where('id_laporan', $ruang['id_laporan'])
                ->where('jenis_ruang', 'admin_pelapor')
                ->first();

            if ($idRuangAdmin) {
                $idRuangPesan[] = (int) $idRuangAdmin['id_ruang'];
            }
        }
        $idRuangPesan = array_values(array_unique($idRuangPesan));

        $pesan = $pesanModel->getPesanDiRuang($idRuangPesan, $search ?: null);

        // Tandai pesan masuk sudah dibaca
        $pesanModel->tandaiDibacaDiRuang($idRuangPesan, $petugas['role']);

        return $this->respond([
            'status'   => 'success',
            'id_ruang' => (int) $idRuang,
            'total'    => count($pesan),
            'pesan'    => $pesan,
        ]);
    }

    // ----------------------------------------------------------------
    // POST /api/v1/chat/ruang/{id_ruang}/pesan
    // ----------------------------------------------------------------
    public function kirimPesan($idRuang = null)
    {
        $session  = Services::session();
        $petugas  = $session->get('ppks_petugas');

        $ruangModel = new RuangChatModel();
        $ruang = $ruangModel->find((int) $idRuang);

        if (! $ruang) {
            return $this->failNotFound('Ruang chat tidak ditemukan.');
        }

        if ($ruang['status_ruang'] !== 'aktif') {
            return $this->fail('Ruang chat sudah diarsipkan dan tidak bisa menerima pesan baru.', 403);
        }

        $input = $this->request->getJSON(true) ?? $this->request->getPost();

        if (empty(trim($input['isi_pesan'] ?? ''))) {
            return $this->failValidationErrors('isi_pesan wajib diisi.');
        }

        $pesanModel = new PesanChatModel();
        $pesanModel->insert([
            'id_ruang'              => (int) $idRuang,
            'id_laporan'            => (int) $ruang['id_laporan'],
            'peran_pengirim'        => $petugas['role'],
            'id_petugas_pengirim'   => (int) $petugas['id_petugas'],
            'nama_tampilan_pengirim'=> $petugas['nama'] . ' (' . ucfirst($petugas['role']) . ')',
            'isi_pesan'             => $input['isi_pesan'],
            'lampiran_path'         => $input['lampiran_path'] ?? null,
            'status_pesan'          => 'terkirim',
            'is_read'               => 0,
        ]);

        // Update timestamp ruang agar muncul di atas daftar
        $ruangModel->update((int) $idRuang, ['updated_at' => date('Y-m-d H:i:s')]);
        if ($petugas['role'] === 'pendamping' && $ruang['jenis_ruang'] !== 'admin_pelapor') {
            $ruangAdmin = $ruangModel
                ->where('id_laporan', $ruang['id_laporan'])
                ->where('jenis_ruang', 'admin_pelapor')
                ->first();

            if ($ruangAdmin) {
                $ruangModel->update((int) $ruangAdmin['id_ruang'], ['updated_at' => date('Y-m-d H:i:s')]);
            }
        }

        return $this->respondCreated([
            'status'  => 'success',
            'message' => 'Pesan berhasil dikirim.',
        ]);
    }

    // ----------------------------------------------------------------
    // Guard: pastikan pendamping hanya akses ruang yang sesuai
    // ----------------------------------------------------------------
    private function checkRuangAccess(array $ruang, array $petugas): void
    {
        if ($petugas['role'] === 'admin') return;

        // Pendamping hanya boleh akses ruang yang terkait penugasannya
        if ($ruang['id_penugasan']) {
            $db = \Config\Database::connect();
            $penugasan = $db->table('distribusi_rujukan')
                ->where('id_penugasan', $ruang['id_penugasan'])
                ->where('id_petugas_tujuan', $petugas['id_petugas'])
                ->get()
                ->getRowArray();

            if (! $penugasan) {
                throw new \CodeIgniter\Exceptions\PageNotFoundException('Ruang chat tidak ditemukan.');
            }
        }
    }

    // ----------------------------------------------------------------
    // Helper publik: verifikasi tiket + no HP, kembalikan id_laporan & id_ruang
    // Dipakai oleh pesanPublik() dan kirimPesanPublik()
    // ----------------------------------------------------------------
    // ----------------------------------------------------------------
    private function verifikasiTiketNoHp(string $nomorTiket): array|false
    {
        // Verifikasi menggunakan email (email wajib, HP opsional)
        $emailInput = trim($this->request->getHeaderLine('X-Kode-Akses')
            ?: $this->request->getGet('email') ?? '');
        if (! $emailInput) return false;
        helper('enkripsi');
        $laporanModel = new LaporanModel();
        $laporan = $laporanModel
            ->select('id_laporan, nomor_tiket, email_pelapor')
            ->where('nomor_tiket', $nomorTiket)
            ->first();
        if (! $laporan) return false;
        $emailTersimpan = strtolower(trim(dekripsi_field($laporan['email_pelapor'] ?? '')));
        if (strtolower(trim($emailInput)) !== $emailTersimpan) return false;
        // Ambil ruang admin_pelapor untuk laporan ini
        $ruangModel = new RuangChatModel();
        $ruang = $ruangModel
            ->where('id_laporan', $laporan['id_laporan'])
            ->where('jenis_ruang', 'admin_pelapor')
            ->where('status_ruang', 'aktif')
            ->first();

        if (! $ruang) return false;

        return ['id_laporan' => (int) $laporan['id_laporan'], 'id_ruang' => (int) $ruang['id_ruang']];
    }

    // ----------------------------------------------------------------
    // GET /api/v1/laporan/lacak/{nomor_tiket}/pesan  (publik)
    // Header: X-Kode-Akses: <no_hp_pelapor>
    // ----------------------------------------------------------------
    public function pesanPublik(string $nomorTiket)
    {
        $ctx = $this->verifikasiTiketNoHp($nomorTiket);
        if ($ctx === false) {
            return $this->failUnauthorized('Verifikasi gagal. Periksa nomor tiket dan nomor handphone.');
        }

        $pesanModel = new PesanChatModel();
        $ruangIds = (new RuangChatModel())->getIdsByLaporan($ctx['id_laporan']);
        $pesan = $pesanModel->getPesanDiRuang($ruangIds);

        // Tandai pesan petugas sudah dibaca oleh pelapor
        $pesanModel->tandaiDibacaDiRuang($ruangIds, 'pelapor');

        return $this->respond([
            'status'   => 'success',
            'id_ruang' => $ctx['id_ruang'],
            'total'    => count($pesan),
            'pesan'    => $pesan,
        ]);
    }

    // ----------------------------------------------------------------
    // POST /api/v1/laporan/lacak/{nomor_tiket}/pesan  (publik)
    // Header: X-Kode-Akses: <no_hp_pelapor>
    // Body  : { "isi_pesan": "..." }
    // ----------------------------------------------------------------
    public function kirimPesanPublik(string $nomorTiket)
    {
        $ctx = $this->verifikasiTiketNoHp($nomorTiket);
        if ($ctx === false) {
            return $this->failUnauthorized('Verifikasi gagal. Periksa nomor tiket dan nomor handphone.');
        }

        $input = $this->request->getJSON(true) ?? $this->request->getPost();
        if (empty(trim($input['isi_pesan'] ?? ''))) {
            return $this->failValidationErrors('isi_pesan wajib diisi.');
        }

        $pesanModel = new PesanChatModel();
        $pesanModel->insert([
            'id_ruang'              => $ctx['id_ruang'],
            'id_laporan'            => $ctx['id_laporan'],
            'peran_pengirim'        => 'pelapor',
            'id_petugas_pengirim'   => null,
            'nama_tampilan_pengirim'=> 'Pelapor',
            'isi_pesan'             => $input['isi_pesan'],
            'lampiran_path'         => null,
            'status_pesan'          => 'terkirim',
            'is_read'               => 0,
        ]);

        $ruangModel = new RuangChatModel();
        // updated_at dikelola otomatis oleh MySQL (ON UPDATE CURRENT_TIMESTAMP)

        return $this->respondCreated([
            'status'  => 'success',
            'message' => 'Pesan terkirim.',
        ]);
    }

    // ----------------------------------------------------------------
    // GET /api/v1/laporan/lacak/{nomor_tiket}/semua-pesan  (publik)
    // Mengambil pesan dari SEMUA ruang aktif milik laporan (admin + pendamping)
    // Header: X-Kode-Akses: <email_pelapor>
    // ----------------------------------------------------------------
    public function semuaPesanPublik(string $nomorTiket)
    {
        $ctx = $this->verifikasiTiketNoHp($nomorTiket);
        if ($ctx === false) {
            return $this->failUnauthorized('Verifikasi gagal.');
        }

        // Ambil semua ruang aktif milik laporan ini
        $ruangModel = new RuangChatModel();
        $semuaRuang = $ruangModel
            ->where('id_laporan', $ctx['id_laporan'])
            ->where('status_ruang', 'aktif')
            ->findAll();

        $pesanModel = new PesanChatModel();
        $semuaPesan = [];

        foreach ($semuaRuang as $ruang) {
            $pesan = $pesanModel->getPesan((int) $ruang['id_ruang']);
            foreach ($pesan as $p) {
                // Tambahkan label ruang agar pelapor tahu dari mana pesan berasal
                $p['label_ruang'] = $ruang['jenis_ruang'] === 'admin_pelapor'
                    ? 'Admin PPKS'
                    : ($ruang['jenis_ruang'] === 'pendamping_psikolog' ? 'Pendamping Psikolog' : 'Pendamping Hukum');
                $semuaPesan[] = $p;
            }
        }

        // Urutkan berdasarkan created_at
        usort($semuaPesan, fn($a, $b) => strtotime($a['created_at']) - strtotime($b['created_at']));

        // Tandai semua pesan sebagai dibaca oleh pelapor
        foreach ($semuaRuang as $ruang) {
            $pesanModel->tandaiDibaca((int) $ruang['id_ruang'], 'pelapor');
        }

        return $this->respond([
            'status' => 'success',
            'total'  => count($semuaPesan),
            'pesan'  => $semuaPesan,
        ]);
    }
}