<?php

namespace App\Filters;

use CodeIgniter\Filters\FilterInterface;
use CodeIgniter\HTTP\RequestInterface;
use CodeIgniter\HTTP\ResponseInterface;
use Config\Services;

/**
 * RoleFilter
 *
 * Dipakai setelah AuthFilter. Memeriksa role petugas.
 * Contoh penggunaan di Routes:
 *   $routes->get('...', '...', ['filter' => 'role:admin']);
 *   $routes->get('...', '...', ['filter' => 'role:pendamping']);
 *
 * Arguments: satu atau lebih role yang diizinkan, dipisah koma.
 */
class RoleFilter implements FilterInterface
{
    public function before(RequestInterface $request, $arguments = null)
    {
        $response = Services::response();
        $session  = Services::session();
        $petugas  = $session->get('ppks_petugas');

        if (! $petugas) {
            return $response
                ->setStatusCode(401)
                ->setJSON(['status' => 'error', 'message' => 'Tidak terautentikasi.']);
        }

        if (! empty($arguments)) {
            $allowedRoles = is_array($arguments) ? $arguments : explode(',', $arguments[0] ?? '');
            if (! in_array($petugas['role'], $allowedRoles, true)) {
                return $response
                    ->setStatusCode(403)
                    ->setJSON(['status' => 'error', 'message' => 'Akses ditolak. Role tidak sesuai.']);
            }
        }
    }

    public function after(RequestInterface $request, ResponseInterface $response, $arguments = null)
    {
        // tidak digunakan
    }
}
