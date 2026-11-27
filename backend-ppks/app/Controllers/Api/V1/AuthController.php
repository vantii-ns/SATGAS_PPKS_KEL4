<?php

namespace App\Controllers\Api\V1;

use CodeIgniter\RESTful\ResourceController;
use App\Models\PetugasModel;
use App\Models\AuditAktivitasModel;
use Config\Services;

/**
 * AuthController
 *
 * POST /api/v1/auth/login   – login petugas (admin | pendamping)
 * POST /api/v1/auth/logout  – hapus sesi
 * GET  /api/v1/auth/me      – data petugas yang sedang login
 */
class AuthController extends ResourceController
{
    protected $format = 'json';

    // ----------------------------------------------------------------
    // POST /api/v1/auth/login
    // ----------------------------------------------------------------
    public function login()
    {
        $input = $this->request->getJSON(true) ?? $this->request->getPost();

        $identifier = trim($input['username'] ?? $input['email'] ?? '');
        $password   = $input['password'] ?? '';

        if (! $identifier || ! $password) {
            return $this->failValidationErrors('Username/email dan password wajib diisi.');
        }

        $petugasModel = new PetugasModel();
        $petugas      = $petugasModel->findByCredential($identifier);

        if (! $petugas || ! password_verify($password, $petugas['password_hash'])) {
            return $this->failUnauthorized('Kredensial tidak valid.');
        }

        // Jika role pendamping, sertakan data profil_pendamping (bidang)
        if ($petugas['role'] === 'pendamping') {
            $profil = $petugasModel->getWithProfil($petugas['id_petugas']);
            $petugas['bidang']            = $profil['bidang'] ?? null;
            $petugas['gelar_spesialisasi']= $profil['gelar_spesialisasi'] ?? null;
            $petugas['is_tersedia']       = $profil['is_tersedia'] ?? 1;
        }

        // Buat token sederhana berbasis hash
        $token = bin2hex(random_bytes(32));

        $session = Services::session();
        $session->set('ppks_petugas', [
            'id_petugas' => $petugas['id_petugas'],
            'nama'       => $petugas['nama_lengkap'],
            'role'       => $petugas['role'],
            'bidang'     => $petugas['bidang'] ?? null,
        ]);
        $session->set('ppks_token', $token);

        // Catat audit login
        $audit = new AuditAktivitasModel();
        $audit->catat(
            $petugas['id_petugas'],
            null,
            'login',
            'Login berhasil: ' . $petugas['nama_lengkap'],
            null,
            null,
            $this->request->getIPAddress()
        );

        // Hapus hash dari respons
        unset($petugas['password_hash']);

        return $this->respond([
            'status'  => 'success',
            'message' => 'Login berhasil.',
            'token'   => $token,
            'petugas' => $petugas,
        ]);
    }

    // ----------------------------------------------------------------
    // POST /api/v1/auth/logout
    // ----------------------------------------------------------------
    public function logout()
    {
        $session  = Services::session();
        $petugas  = $session->get('ppks_petugas');

        if ($petugas) {
            $audit = new AuditAktivitasModel();
            $audit->catat(
                $petugas['id_petugas'],
                null,
                'logout',
                'Logout: ' . $petugas['nama'],
                null,
                null,
                $this->request->getIPAddress()
            );
        }

        $session->remove('ppks_petugas');
        $session->remove('ppks_token');

        return $this->respond(['status' => 'success', 'message' => 'Logout berhasil.']);
    }

    // ----------------------------------------------------------------
    // GET /api/v1/auth/me
    // ----------------------------------------------------------------
    public function me()
    {
        $session = Services::session();
        $petugas = $session->get('ppks_petugas');

        if (! $petugas) {
            return $this->failUnauthorized('Tidak terautentikasi.');
        }

        // Ambil data lengkap termasuk profil_pendamping
        $petugasModel = new PetugasModel();
        $data         = $petugasModel->getWithProfil($petugas['id_petugas']);

        if (! $data) {
            return $this->failNotFound('Data petugas tidak ditemukan.');
        }

        unset($data['password_hash']);

        return $this->respond([
            'status'  => 'success',
            'petugas' => $data,
        ]);
    }
}
