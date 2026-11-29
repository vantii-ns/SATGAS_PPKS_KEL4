<?php

/**
 * Helper enkripsi untuk field sensitif pelapor.
 *
 * Memakai AES-256-CBC. Key diambil dari env('encryption.key').
 * Output: binary string — cocok disimpan ke kolom VARBINARY(255).
 *
 * Fungsi:
 *   enkripsi_field(string $plain): string   → binary cipher
 *   dekripsi_field(string $cipher): string  → plain text
 */

if (! function_exists('enkripsi_field')) {
    function enkripsi_field(string $plain): string
    {
        return \App\Libraries\ReportFieldEncryption::encrypt(
            $plain,
            \App\Libraries\ReportFieldEncryption::currentKey()
        );
    }
}

if (! function_exists('dekripsi_field')) {
    function dekripsi_field(string $binary): string
    {
        if ($binary === '') {
            return '';
        }

        $plain = \App\Libraries\ReportFieldEncryption::decrypt(
            $binary,
            \App\Libraries\ReportFieldEncryption::currentKey()
        );
        if ($plain === false) {
            throw new \RuntimeException('Data laporan tidak dapat dibuka; periksa encryption.key.');
        }

        return $plain;
    }
}
