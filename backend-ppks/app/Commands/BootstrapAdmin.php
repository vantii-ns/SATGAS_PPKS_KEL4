<?php

namespace App\Commands;

use App\Models\PetugasModel;
use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;
use Config\Database;

class BootstrapAdmin extends BaseCommand
{
    protected $group       = 'Database';
    protected $name        = 'admin:bootstrap';
    protected $description = 'Create the first admin account from local environment variables.';

    public function run(array $params)
    {
        $name     = trim((string) env('BOOTSTRAP_ADMIN_NAME', ''));
        $email    = trim((string) env('BOOTSTRAP_ADMIN_EMAIL', ''));
        $username = trim((string) env('BOOTSTRAP_ADMIN_USERNAME', ''));
        $password = (string) env('BOOTSTRAP_ADMIN_PASSWORD', '');

        if ($name === '' || filter_var($email, FILTER_VALIDATE_EMAIL) === false
            || ! preg_match('/^[A-Za-z0-9._-]{4,80}$/', $username)
            || strlen($password) < 12) {
            CLI::error(
                'Set BOOTSTRAP_ADMIN_NAME, a valid BOOTSTRAP_ADMIN_EMAIL, '
                . 'a 4-80 character BOOTSTRAP_ADMIN_USERNAME, and a BOOTSTRAP_ADMIN_PASSWORD '
                . 'with at least 12 characters in the backend .env.'
            );
            return EXIT_ERROR;
        }

        $db = Database::connect();
        $lock = $db->query(
            'SELECT GET_LOCK(?, 10) AS acquired',
            ['ppks_admin_bootstrap']
        )->getRowArray();
        if ((int) ($lock['acquired'] ?? 0) !== 1) {
            CLI::error('Could not acquire the admin bootstrap lock.');
            return EXIT_ERROR;
        }

        try {
            if ($db->table('petugas')->where('role', 'admin')->countAllResults() > 0) {
                CLI::error('An admin account already exists. Bootstrap was refused.');
                return EXIT_ERROR;
            }

            if ($db->table('petugas')->groupStart()
                ->where('email', $email)
                ->orWhere('username', $username)
                ->groupEnd()
                ->countAllResults() > 0) {
                CLI::error('The requested admin email or username is already in use.');
                return EXIT_ERROR;
            }

            $petugasModel = new PetugasModel();
            $idPetugas = $petugasModel->insert([
                'nama_lengkap' => $name,
                'jenis_kelamin' => 'tidak_menyebutkan',
                'email' => $email,
                'username' => $username,
                'password_hash' => password_hash($password, PASSWORD_DEFAULT),
                'role' => 'admin',
                'is_active' => 1,
            ]);
            unset($password);

            if ($idPetugas === false) {
                CLI::error('Admin account could not be created. Check the database and account fields.');
                return EXIT_ERROR;
            }

            CLI::write("Admin account created (ID {$idPetugas}, username {$username}).");
            CLI::write('Remove the BOOTSTRAP_ADMIN_* values from .env after confirming access.');

            return EXIT_SUCCESS;
        } finally {
            $db->query('SELECT RELEASE_LOCK(?)', ['ppks_admin_bootstrap']);
        }
    }
}
