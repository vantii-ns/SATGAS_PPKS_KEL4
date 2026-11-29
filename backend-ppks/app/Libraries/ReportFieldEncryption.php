<?php

namespace App\Libraries;

class ReportFieldEncryption
{
    public static function currentKey(): string
    {
        $keyHex = (string) env('encryption.key', '');
        if (! preg_match('/\A[a-f0-9]{64}\z/i', $keyHex)) {
            throw new \RuntimeException('Set encryption.key to a 64-character hexadecimal key in .env.');
        }

        $key = hex2bin($keyHex);
        if ($key === false) {
            throw new \RuntimeException('The configured encryption key is invalid.');
        }

        return $key;
    }

    public static function legacyKey(string $rawKey): string
    {
        if ($rawKey === '') {
            throw new \RuntimeException('The legacy encryption key is required for migration.');
        }

        return substr(str_pad($rawKey, 32, "\0"), 0, 32);
    }

    public static function encrypt(string $plainText, string $key): string
    {
        $iv = random_bytes(16);
        $cipherText = openssl_encrypt($plainText, 'AES-256-CBC', $key, OPENSSL_RAW_DATA, $iv);
        if ($cipherText === false) {
            throw new \RuntimeException('Report field encryption failed.');
        }

        return $iv . $cipherText;
    }

    public static function decrypt(string $binary, string $key): string|false
    {
        if (strlen($binary) <= 16) {
            return false;
        }

        return openssl_decrypt(
            substr($binary, 16),
            'AES-256-CBC',
            $key,
            OPENSSL_RAW_DATA,
            substr($binary, 0, 16)
        );
    }
}
