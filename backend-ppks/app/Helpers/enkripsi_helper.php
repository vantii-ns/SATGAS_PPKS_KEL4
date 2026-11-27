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
        $key    = _enkripsi_key();
        $iv     = random_bytes(16);
        $cipher = openssl_encrypt($plain, 'AES-256-CBC', $key, OPENSSL_RAW_DATA, $iv);

        if ($cipher === false) {
            throw new \RuntimeException('Enkripsi field gagal.');
        }

        // Simpan IV (16 byte) + cipher bersama agar bisa didekripsi
        return $iv . $cipher;
    }
}

if (! function_exists('dekripsi_field')) {
    function dekripsi_field(string $binary): string
    {
        if (strlen($binary) <= 16) {
            return '';
        }

        $key    = _enkripsi_key();
        $iv     = substr($binary, 0, 16);
        $cipher = substr($binary, 16);
        $plain  = openssl_decrypt($cipher, 'AES-256-CBC', $key, OPENSSL_RAW_DATA, $iv);

        return $plain !== false ? $plain : '';
    }
}

if (! function_exists('_enkripsi_key')) {
    function _enkripsi_key(): string
    {
        $raw = env('encryption.key', 'ppks-uinsa-secret-key-2026-!!!!!!');
        // Pastikan panjang key tepat 32 byte untuk AES-256
        return substr(str_pad($raw, 32, "\0"), 0, 32);
    }
}
