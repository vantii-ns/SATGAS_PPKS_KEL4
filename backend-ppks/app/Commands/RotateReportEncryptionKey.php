<?php

namespace App\Commands;

use App\Libraries\ReportFieldEncryption;
use CodeIgniter\CLI\BaseCommand;
use CodeIgniter\CLI\CLI;
use Config\Database;

class RotateReportEncryptionKey extends BaseCommand
{
    protected $group       = 'Database';
    protected $name        = 'encryption:rotate-report-fields';
    protected $description = 'Re-encrypt existing report contact fields with encryption.key.';

    public function run(array $params)
    {
        $legacyRawKey = (string) env('ENCRYPTION_LEGACY_KEY', '');
        $newKey = ReportFieldEncryption::currentKey();
        $legacyKey = $legacyRawKey !== ''
            ? ReportFieldEncryption::legacyKey($legacyRawKey)
            : null;
        $db = Database::connect();
        if (! $db->transBegin()) {
            CLI::error('Could not start the encryption migration transaction.');
            return EXIT_ERROR;
        }

        $committed = false;
        $migratedCount = 0;
        $verifiedCount = 0;
        try {
            $rows = $db->query(
                'SELECT id_laporan, email_pelapor, no_hp_pelapor, nama_pelapor_terenkripsi, updated_at '
                . 'FROM laporan FOR UPDATE'
            )->getResultArray();
            $updates = [];
            $expected = [];

            foreach ($rows as $row) {
                $email = false;
                $phone = false;
                $sourceKey = $newKey;
                $legacyDataIsValid = false;
                if ($legacyKey !== null) {
                    $email = ReportFieldEncryption::decrypt((string) $row['email_pelapor'], $legacyKey);
                    $phone = ReportFieldEncryption::decrypt((string) $row['no_hp_pelapor'], $legacyKey);
                    $legacyDataIsValid = $this->validContacts($email, $phone);
                }

                if ($legacyDataIsValid) {
                    $sourceKey = $legacyKey;
                } else {
                    $email = ReportFieldEncryption::decrypt((string) $row['email_pelapor'], $newKey);
                    $phone = ReportFieldEncryption::decrypt((string) $row['no_hp_pelapor'], $newKey);
                    if (! $this->validContacts($email, $phone)) {
                        CLI::error(
                            'A report contact could not be verified; no rows were changed. '
                            . 'Set ENCRYPTION_LEGACY_KEY if it still uses the previous key.'
                        );
                        return EXIT_ERROR;
                    }
                }

                $expected[$row['id_laporan']] = [
                    'email_pelapor' => $email,
                    'no_hp_pelapor' => $phone,
                    'updated_at' => $row['updated_at'],
                ];

                if ($sourceKey === $legacyKey) {
                    $updates[$row['id_laporan']] = [
                        'email_pelapor' => ReportFieldEncryption::encrypt($email, $newKey),
                        'no_hp_pelapor' => ReportFieldEncryption::encrypt($phone, $newKey),
                        'updated_at' => $row['updated_at'],
                    ];
                }

                if ($row['nama_pelapor_terenkripsi'] !== null) {
                    $name = ReportFieldEncryption::decrypt(
                        (string) $row['nama_pelapor_terenkripsi'],
                        $sourceKey
                    );
                    if ($name === false || preg_match('//u', $name) !== 1) {
                        CLI::error('A report name could not be verified; no rows were changed.');
                        return EXIT_ERROR;
                    }
                    $expected[$row['id_laporan']]['nama_pelapor_terenkripsi'] = $name;
                    if ($sourceKey === $legacyKey) {
                        $updates[$row['id_laporan']]['nama_pelapor_terenkripsi'] =
                            ReportFieldEncryption::encrypt($name, $newKey);
                    }
                }
            }

            foreach ($updates as $idLaporan => $fields) {
                if (! $db->table('laporan')->where('id_laporan', $idLaporan)->update($fields)) {
                    CLI::error('A report could not be updated; the migration was rolled back.');
                    return EXIT_ERROR;
                }
                $migratedCount++;
            }

            foreach ($expected as $idLaporan => $fields) {
                $stored = $db->table('laporan')
                    ->select('email_pelapor, no_hp_pelapor, nama_pelapor_terenkripsi, updated_at')
                    ->where('id_laporan', $idLaporan)
                    ->get()
                    ->getRowArray();
                if (
                    ! $stored
                    || ReportFieldEncryption::decrypt((string) $stored['email_pelapor'], $newKey) !== $fields['email_pelapor']
                    || ReportFieldEncryption::decrypt((string) $stored['no_hp_pelapor'], $newKey) !== $fields['no_hp_pelapor']
                    || $stored['updated_at'] !== $fields['updated_at']
                ) {
                    CLI::error('A migrated report failed read-back verification; the migration was rolled back.');
                    return EXIT_ERROR;
                }

                if (array_key_exists('nama_pelapor_terenkripsi', $fields)) {
                    $storedName = ReportFieldEncryption::decrypt(
                        (string) $stored['nama_pelapor_terenkripsi'],
                        $newKey
                    );
                    if ($storedName !== $fields['nama_pelapor_terenkripsi']) {
                        CLI::error('A migrated report name failed read-back verification; the migration was rolled back.');
                        return EXIT_ERROR;
                    }
                }
                $verifiedCount++;
            }

            if (! $db->transCommit()) {
                CLI::error('The encryption migration could not be committed.');
                return EXIT_ERROR;
            }
            $committed = true;
        } finally {
            if (! $committed) {
                $db->transRollback();
            }
        }

        CLI::write(
            "Encryption key migration complete; migrated {$migratedCount} report(s), "
            . "verified {$verifiedCount} report(s)."
        );
        CLI::write('Remove ENCRYPTION_LEGACY_KEY from .env after confirming contact access.');

        return EXIT_SUCCESS;
    }

    private function validContacts(string|false $email, string|false $phone): bool
    {
        return $email !== false
            && filter_var($email, FILTER_VALIDATE_EMAIL) !== false
            && $phone !== false
            && preg_match('/^[0-9+][0-9\s-]{7,18}$/', $phone) === 1;
    }
}
