<?php

use CodeIgniter\Router\RouteCollection;

/** @var RouteCollection $routes */

// ============================================================
// PUBLIK (tanpa autentikasi)
// ============================================================
$routes->get('/', 'Home::index');

$routes->group('api/v1', ['namespace' => 'App\Controllers\Api'], static function ($routes) {

    $routes->options('(:any)', static function () {
        return service('response')->setStatusCode(204);
    });

    // ---- Master / Form Options ----
    $routes->get('master/form-options', 'V1\MasterController::formOptions');

    // ---- Autentikasi Petugas ----
    $routes->post('auth/login',  'V1\AuthController::login');
    $routes->post('auth/logout', 'V1\AuthController::logout');
    $routes->get('auth/me',      'V1\AuthController::me');

    // ---- Pelaporan (publik) ----
    $routes->post('laporan', 'V1\LaporanController::kirim');

    // ---- Lacak Laporan (publik) ----
    $routes->get('laporan/lacak/(:segment)', 'V1\LaporanController::lacak/$1');

    // ---- Chat Pelapor (publik, verifikasi tiket + no HP) ----
    $routes->get('laporan/lacak/(:segment)/pesan',  'V1\ChatController::pesanPublik/$1');
    $routes->post('laporan/lacak/(:segment)/pesan', 'V1\ChatController::kirimPesanPublik/$1');

    // ============================================================
    // TERAUTENTIKASI â€” Auth filter diterapkan per route
    // ============================================================

    // ---- Laporan: daftar & detail (admin + pendamping) ----
    $routes->get('laporan', 'V1\LaporanController::index',
        ['filter' => 'auth']);
    $routes->get('laporan/lampiran/(:num)', 'V1\LaporanController::unduhLampiran/$1',
        ['filter' => 'auth']);
    $routes->get('laporan/(:num)', 'V1\LaporanController::show/$1',
        ['filter' => 'auth']);

    // ---- Laporan: ubah status (admin only) ----
    $routes->patch('laporan/(:num)/status', 'V1\LaporanController::updateStatus/$1',
        ['filter' => ['auth', 'role:admin']]);

    // ---- Verifikasi (admin only) ----
    $routes->post('laporan/(:num)/verifikasi', 'V1\VerifikasiController::verifikasi/$1',
        ['filter' => ['auth', 'role:admin']]);

    // ---- Rujukan (admin only) ----
    $routes->post('laporan/(:num)/rujukan', 'V1\RujukanController::rujukan/$1',
        ['filter' => ['auth', 'role:admin']]);

    // ---- Pendampingan (pendamping only) ----
    $routes->get('pendampingan/kasus-saya', 'V1\PendampinganController::kasusSaya',
        ['filter' => ['auth', 'role:pendamping']]);
    $routes->post('pendampingan/(:num)/mulai', 'V1\PendampinganController::mulai/$1',
        ['filter' => ['auth', 'role:pendamping']]);
    $routes->post('pendampingan/(:num)/catatan', 'V1\PendampinganController::tambahCatatan/$1',
        ['filter' => ['auth', 'role:pendamping']]);
    $routes->post('pendampingan/(:num)/selesai', 'V1\PendampinganController::selesai/$1',
        ['filter' => ['auth', 'role:pendamping']]);

    // ---- Chat (admin + pendamping) ----
    $routes->get('chat/ruang', 'V1\ChatController::daftarRuang',
        ['filter' => 'auth']);
    $routes->get('chat/ruang/(:num)/pesan', 'V1\ChatController::pesanRuang/$1',
        ['filter' => 'auth']);
    $routes->post('chat/ruang/(:num)/pesan', 'V1\ChatController::kirimPesan/$1',
        ['filter' => 'auth']);

    // ---- Pengguna / CRUD Petugas (admin only) ----
    $routes->get('pengguna', 'V1\PenggunaController::index',
        ['filter' => ['auth', 'role:admin']]);
    $routes->post('pengguna', 'V1\PenggunaController::create',
        ['filter' => ['auth', 'role:admin']]);
    $routes->get('pengguna/pendamping/(:segment)', 'V1\PenggunaController::pendampingByBidang/$1',
        ['filter' => ['auth', 'role:admin']]);
    $routes->get('pengguna/(:num)', 'V1\PenggunaController::show/$1',
        ['filter' => ['auth', 'role:admin']]);
    $routes->put('pengguna/(:num)', 'V1\PenggunaController::update/$1',
        ['filter' => ['auth', 'role:admin']]);
    $routes->delete('pengguna/(:num)', 'V1\PenggunaController::delete/$1',
        ['filter' => ['auth', 'role:admin']]);

    // ---- Statistik & Report (admin only) ----
    $routes->get('statistik/dashboard', 'V1\StatistikController::dashboard',
        ['filter' => ['auth', 'role:admin']]);
    $routes->post('statistik/report/ekspor', 'V1\StatistikController::ekspor',
        ['filter' => ['auth', 'role:admin']]);
});
