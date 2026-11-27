<?php

namespace App\Models;

use CodeIgniter\Model;

/**
 * LaporanModel
 *
 * Tabel: laporan
 * PK   : id_laporan
 *
 * Kolom email_pelapor, no_hp_pelapor, nama_pelapor_terenkripsi
 * disimpan sebagai VARBINARY — dienkripsi/dekripsi via enkripsi_helper.
 */
class LaporanModel extends Model
{
    protected $table         = 'laporan';
    protected $primaryKey    = 'id_laporan';
    protected $returnType    = 'array';
    protected $useSoftDeletes = false;
    protected $useTimestamps  = true;
    protected $createdField   = 'created_at';
    protected $updatedField   = 'updated_at';

    protected $allowedFields = [
        'nomor_tiket',
        'kode_verifikasi_akses',
        'metode_pelaporan',
        'peran_pelapor',
        'jenis_kelamin',
        'nama_pelapor_terenkripsi',
        'email_pelapor',
        'no_hp_pelapor',
        'id_jenis_kejadian',
        'tanggal_kejadian',
        'perkiraan_waktu',
        'id_lokasi',
        'detail_lokasi_terbatas',
        'kronologi',
        'kebutuhan_pelapor',
        'persetujuan_privasi',
        'status_laporan',
    ];

    protected $validationRules = [
        'metode_pelaporan'  => 'required|in_list[anonim_terlindungi]',
        'peran_pelapor'     => 'required|in_list[korban,saksi]',
        'jenis_kelamin'     => 'required|in_list[perempuan,laki_laki,tidak_menyebutkan]',
        'id_jenis_kejadian' => 'required|integer',
        'tanggal_kejadian'  => 'required|valid_date[Y-m-d]',
        'kronologi'         => 'required|min_length[10]',
        'persetujuan_privasi' => 'required',
    ];

    protected $validationMessages = [
        'peran_pelapor' => [
            'in_list' => 'Peran hanya boleh korban atau saksi.',
        ],
        'jenis_kelamin' => [
            'required' => 'Jenis kelamin wajib dipilih.',
        ],
    ];

    // ----------------------------------------------------------------
    // Helper: generate nomor tiket PPKS-YYMMDD-XXXX
    // ----------------------------------------------------------------
    public function generateNomorTiket(): string
    {
        $prefix = 'PPKS-' . date('ymd') . '-';
        do {
            $suffix = strtoupper(substr(bin2hex(random_bytes(2)), 0, 4));
            $tiket  = $prefix . $suffix;
        } while ($this->where('nomor_tiket', $tiket)->countAllResults() > 0);

        return $tiket;
    }

    // ----------------------------------------------------------------
    // Helper: generate kode verifikasi akses (6 digit numerik)
    // ----------------------------------------------------------------
    public function generateKodeVerifikasi(): string
    {
        return str_pad((string) random_int(100000, 999999), 6, '0', STR_PAD_LEFT);
    }

    // ----------------------------------------------------------------
    // Insert laporan dengan enkripsi field sensitif
    // ----------------------------------------------------------------
    public function simpanLaporan(array $data): int|false
    {
        helper('enkripsi');

        if (isset($data['email_pelapor'])) {
            $data['email_pelapor'] = enkripsi_field($data['email_pelapor']);
        }
        if (isset($data['no_hp_pelapor'])) {
            $data['no_hp_pelapor'] = enkripsi_field($data['no_hp_pelapor']);
        }
        if (! empty($data['nama_pelapor'])) {
            $data['nama_pelapor_terenkripsi'] = enkripsi_field($data['nama_pelapor']);
        }
        unset($data['nama_pelapor']);

        $this->insert($data);
        $id = $this->insertID();
        return $id ?: false;
    }

    // ----------------------------------------------------------------
    // Ambil laporan dengan field sensitif terdekripsi (admin/pendamping)
    // ----------------------------------------------------------------
    public function getWithDecrypted(int $idLaporan): ?array
    {
        helper('enkripsi');

        $row = $this->find($idLaporan);
        if (! $row) return null;

        $row['email_pelapor_plain'] = dekripsi_field($row['email_pelapor'] ?? '');
        $row['no_hp_plain']         = dekripsi_field($row['no_hp_pelapor'] ?? '');
        $row['nama_pelapor_plain']  = dekripsi_field($row['nama_pelapor_terenkripsi'] ?? '');

        // Jangan expose binary ke response
        unset($row['email_pelapor'], $row['no_hp_pelapor'], $row['nama_pelapor_terenkripsi']);

        return $row;
    }

    // ----------------------------------------------------------------
    // Ambil email pelapor untuk notifikasi
    // ----------------------------------------------------------------
    public function getEmailPelapor(int $idLaporan): string
    {
        helper('enkripsi');
        $row = $this->select('email_pelapor')->find($idLaporan);
        return $row ? dekripsi_field($row['email_pelapor']) : '';
    }

    // ----------------------------------------------------------------
    // Statistik distribusi status untuk dashboard
    // ----------------------------------------------------------------
    public function distribusiStatus(): array
    {
        $statuses = ['baru', 'terverifikasi', 'ditugaskan', 'dalam_pendampingan', 'selesai'];
        $result   = [];

        foreach ($statuses as $s) {
            $result[$s] = $this->where('status_laporan', $s)->countAllResults();
        }

        return $result;
    }

    // ----------------------------------------------------------------
    // Statistik tren bulanan untuk dashboard
    // ----------------------------------------------------------------
    public function trenBulanan(int $bulan = 6): array
    {
        $db = \Config\Database::connect();
        return $db->query(
            "SELECT DATE_FORMAT(created_at, '%Y-%m') AS bulan, COUNT(*) AS total
             FROM laporan
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? MONTH)
             GROUP BY bulan
             ORDER BY bulan ASC",
            [$bulan]
        )->getResultArray();
    }

    // ----------------------------------------------------------------
    // Ambil laporan untuk ekspor (anonimisasi)
    // ----------------------------------------------------------------
    public function getForEkspor(string $periodeMultai, string $periodeSelesai): array
    {
        return $this
            ->select([
                'id_laporan',
                'nomor_tiket',
                'metode_pelaporan',
                'peran_pelapor',
                'jenis_kelamin',
                'id_jenis_kejadian',
                'tanggal_kejadian',
                'id_lokasi',
                'status_laporan',
                'created_at',
            ])
            ->where('DATE(created_at) >=', $periodeMultai)
            ->where('DATE(created_at) <=', $periodeSelesai)
            ->findAll();
    }
}
