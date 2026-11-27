<?php

namespace App\Filters;

use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Config\Services;

/**
 * AuthFilter
 *
 * Memeriksa token JWT sederhana berbasis session/bearer.
 * Token dikirim via header: Authorization: Bearer <token>
 * Token dibuat saat login dan disimpan di session petugas.
 *
 * Data yang dicek:
 *   - Header Authorization: Bearer <token>
 *   - Session 'ppks_token' + 'ppks_petugas'
 */
class AuthFilter implements FilterInterface
{
    public function before(RequestInterface $request, $arguments = null)
    {
        $response = Services::response();

        // Izinkan OPTIONS (preflight CORS)
        if ($request->getMethod() === 'options') {
            return $response->setStatusCode(200)->setBody('');
        }

        $token = $this->extractToken($request);

        if (! $token) {
            return $response
                ->setStatusCode(401)
                ->setJSON(['status' => 'error', 'message' => 'Token tidak ditemukan. Silakan login.']);
        }

        $session  = Services::session();
        $petugas  = $session->get('ppks_petugas');
        $sessToken = $session->get('ppks_token');

        if (! $petugas || $sessToken !== $token) {
            return $response
                ->setStatusCode(401)
                ->setJSON(['status' => 'error', 'message' => 'Token tidak valid atau sesi telah berakhir.']);
        }

        // Simpan data petugas ke request agar controller bisa akses via $this->request->ppks_petugas
        $request->ppks_petugas = $petugas;
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
        // tidak digunakan
    }

    private function extractToken(RequestInterface $request): ?string
    {
        $header = $request->getHeaderLine('Authorization');
        if ($header && str_starts_with($header, 'Bearer ')) {
            return substr($header, 7);
        }
        return null;
    }
}
