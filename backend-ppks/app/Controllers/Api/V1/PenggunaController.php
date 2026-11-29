<?php

namespace App\Controllers\Api\V1;

use CodeIgniter\RESTful\ResourceController;
use App\Models\PetugasModel;
use App\Models\ProfilPendampingModel;
use App\Models\AuditAktivitasModel;
use Config\Services;

/**
 * PenggunaController
 *
 * CRUD petugas & profil_pendamping.
 * Semua endpoint admin-only.
 *
 * GET    /api/v1/pengguna                      – daftar semua petugas
 * GET    /api/v1/pengguna/{id}                 – detail petugas + profil_pendamping
 * POST   /api/v1/pengguna                      – buat petugas baru
 * PUT    /api/v1/pengguna/{id}                 – update petugas
 * DELETE /api/v1/pengguna/{id}                 – nonaktifkan petugas (soft)
 * GET    /api/v1/pengguna/pendamping/{bidang}  – daftar pendamping per bidang
 */
class PenggunaController extends ResourceController
{
    protected $format = 'json';

    // ----------------------------------------------------------------
    // GET /api/v1/pengguna
    // ----------------------------------------------------------------
    public function index()
    {
        $petugasModel = new PetugasModel();
        $db = \Config\Database::connect();

        $data = $db->table('petugas p')
            ->select('p.id_petugas, p.nama_lengkap, p.jenis_kelamin, p.email, p.username,
                      p.role, p.unit_kerja, p.is_active, p.created_at,
                      pp.bidang, pp.gelar_spesialisasi, pp.is_tersedia')
            ->join('profil_pendamping pp', 'pp.id_petugas = p.id_petugas', 'left')
            ->orderBy('p.role', 'ASC')
            ->orderBy('p.nama_lengkap', 'ASC')
            ->get()
            ->getResultArray();

        return $this->respond([
            'status' => 'success',
            'total'  => count($data),
            'data'   => $data,
        ]);
    }

    // ----------------------------------------------------------------
    // GET /api/v1/pengguna/{id}
    // ----------------------------------------------------------------
    public function show($id = null)
    {
        $petugasModel = new PetugasModel();
        $data = $petugasModel->getWithProfil((int) $id);

        if (! $data) {
            return $this->failNotFound('Petugas tidak ditemukan.');
        }

        unset($data['password_hash']);

        return $this->respond([
            'status' => 'success',
            'data'   => $data,
        ]);
    }

    // ----------------------------------------------------------------
    // POST /api/v1/pengguna
    // ----------------------------------------------------------------
    public function create()
    {
        $session = Services::session();
        $admin   = $session->get('ppks_petugas');

        $input = $this->request->getJSON(true) ?? $this->request->getPost();

        $required = ['nama_lengkap', 'jenis_kelamin', 'email', 'username', 'password', 'role'];
        foreach ($required as $f) {
            if (empty($input[$f])) {
                return $this->failValidationErrors("Field '{$f}' wajib diisi.");
            }
        }
        if (! is_string($input['password']) || mb_strlen($input['password']) < 12) {
            return $this->failValidationErrors('Password minimal 12 karakter.');
        }

        if (! in_array($input['role'], ['admin', 'pendamping'], true)) {
            return $this->failValidationErrors('role harus "admin" atau "pendamping".');
        }

        if ($input['role'] === 'pendamping' && empty($input['bidang'])) {
            return $this->failValidationErrors('Field bidang wajib diisi untuk role pendamping.');
        }

        if (! in_array($input['bidang'] ?? '', ['psikolog', 'hukum', ''], true)) {
            return $this->failValidationErrors('bidang harus "psikolog" atau "hukum".');
        }

        $petugasModel = new PetugasModel();

        // Cek duplikat
        if ($petugasModel->where('email', $input['email'])->countAllResults() > 0) {
            return $this->fail('Email sudah digunakan.', 409);
        }
        if ($petugasModel->where('username', $input['username'])->countAllResults() > 0) {
            return $this->fail('Username sudah digunakan.', 409);
        }

        $db = \Config\Database::connect();
        $db->transStart();

        $petugasModel->insert([
            'nama_lengkap'  => $input['nama_lengkap'],
            'jenis_kelamin' => $input['jenis_kelamin'],
            'email'         => $input['email'],
            'username'      => $input['username'],
            'password_hash' => password_hash($input['password'], PASSWORD_DEFAULT),
            'role'          => $input['role'],
            'unit_kerja'    => $input['unit_kerja'] ?? 'Satgas PPKS UINSA',
            'no_hp'         => $input['no_hp'] ?? null,
            'is_active'     => 1,
        ]);
        $idPetugas = (int) $db->insertID();

        if ($input['role'] === 'pendamping') {
            $profilModel = new ProfilPendampingModel();
            $profilModel->insert([
                'id_petugas'        => $idPetugas,
                'bidang'            => $input['bidang'],
                'gelar_spesialisasi'=> $input['gelar_spesialisasi'] ?? null,
                'keahlian'          => $input['keahlian'] ?? null,
                'deskripsi_layanan' => $input['deskripsi_layanan'] ?? null,
                'kuota_maksimal'    => $input['kuota_maksimal'] ?? 15,
                'is_tersedia'       => 1,
            ]);
        }

        $auditModel = new AuditAktivitasModel();
        $auditModel->catat(
            (int) $admin['id_petugas'],
            null,
            'buat_pengguna',
            "Petugas baru dibuat: {$input['nama_lengkap']} (role: {$input['role']})",
            'petugas',
            $idPetugas,
            $this->request->getIPAddress()
        );

        $db->transComplete();

        if (! $db->transStatus()) {
            return $this->failServerError('Gagal membuat pengguna.');
        }

        return $this->respondCreated([
            'status'    => 'success',
            'message'   => 'Petugas baru berhasil dibuat.',
            'id_petugas'=> $idPetugas,
        ]);
    }

    // ----------------------------------------------------------------
    // PUT /api/v1/pengguna/{id}
    // ----------------------------------------------------------------
    public function update($id = null)
    {
        $session = Services::session();
        $admin   = $session->get('ppks_petugas');

        $input = $this->request->getJSON(true) ?? $this->request->getRawInput();
        if (is_string($input)) {
            parse_str($input, $input);
        }

        if (array_key_exists('password', $input) && $input['password'] !== ''
            && (! is_string($input['password']) || mb_strlen($input['password']) < 12)) {
            return $this->failValidationErrors('Password minimal 12 karakter.');
        }

        $petugasModel = new PetugasModel();
        $existing = $petugasModel->find((int) $id);

        if (! $existing) {
            return $this->failNotFound('Petugas tidak ditemukan.');
        }

        $updateData = array_filter([
            'nama_lengkap'  => $input['nama_lengkap']  ?? null,
            'jenis_kelamin' => $input['jenis_kelamin']  ?? null,
            'email'         => $input['email']          ?? null,
            'unit_kerja'    => $input['unit_kerja']     ?? null,
            'no_hp'         => $input['no_hp']          ?? null,
            'is_active'     => isset($input['is_active']) ? (int) $input['is_active'] : null,
        ], fn($v) => $v !== null);

        if (! empty($input['password'])) {
            $updateData['password_hash'] = password_hash($input['password'], PASSWORD_DEFAULT);
        }

        if (! empty($updateData)) {
            $petugasModel->update((int) $id, $updateData);
        }

        // Update profil_pendamping jika ada
        if (! empty($input['bidang']) || ! empty($input['is_tersedia'])) {
            $profilModel = new ProfilPendampingModel();
            $profil = $profilModel->getByPetugas((int) $id);

            $profilUpdate = array_filter([
                'bidang'            => $input['bidang']            ?? null,
                'gelar_spesialisasi'=> $input['gelar_spesialisasi'] ?? null,
                'keahlian'          => $input['keahlian']           ?? null,
                'deskripsi_layanan' => $input['deskripsi_layanan']  ?? null,
                'is_tersedia'       => isset($input['is_tersedia']) ? (int) $input['is_tersedia'] : null,
            ], fn($v) => $v !== null);

            if ($profil) {
                $profilModel->update($profil['id_profil'], $profilUpdate);
            } else {
                $profilModel->insert(array_merge($profilUpdate, ['id_petugas' => (int) $id]));
            }
        }

        $auditModel = new AuditAktivitasModel();
        $auditModel->catat(
            (int) $admin['id_petugas'],
            null,
            'update_pengguna',
            "Petugas ID {$id} diperbarui.",
            'petugas',
            (int) $id,
            $this->request->getIPAddress()
        );

        return $this->respond(['status' => 'success', 'message' => 'Data petugas berhasil diperbarui.']);
    }

    // ----------------------------------------------------------------
    // DELETE /api/v1/pengguna/{id}  (soft: nonaktifkan)
    // ----------------------------------------------------------------
    public function delete($id = null)
    {
        $session = Services::session();
        $admin   = $session->get('ppks_petugas');

        $petugasModel = new PetugasModel();
        if (! $petugasModel->find((int) $id)) {
            return $this->failNotFound('Petugas tidak ditemukan.');
        }

        $petugasModel->update((int) $id, ['is_active' => 0]);

        $auditModel = new AuditAktivitasModel();
        $auditModel->catat(
            (int) $admin['id_petugas'],
            null,
            'nonaktifkan_pengguna',
            "Petugas ID {$id} dinonaktifkan.",
            'petugas',
            (int) $id,
            $this->request->getIPAddress()
        );

        return $this->respond(['status' => 'success', 'message' => 'Petugas berhasil dinonaktifkan.']);
    }

    // ----------------------------------------------------------------
    // GET /api/v1/pengguna/pendamping/{bidang}
    // ----------------------------------------------------------------
    public function pendampingByBidang($bidang = null)
    {
        if (! in_array($bidang, ['psikolog', 'hukum'], true)) {
            return $this->failValidationErrors('bidang harus "psikolog" atau "hukum".');
        }

        $petugasModel = new PetugasModel();
        $data = $petugasModel->getPendampingByBidang($bidang);

        return $this->respond([
            'status' => 'success',
            'bidang' => $bidang,
            'total'  => count($data),
            'data'   => $data,
        ]);
    }
}
