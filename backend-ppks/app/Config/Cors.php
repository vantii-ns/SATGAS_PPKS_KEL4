<?php

namespace Config;

use CodeIgniter\Config\BaseConfig;

/**
 * Cross-Origin Resource Sharing (CORS) Configuration
 *
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
 */
class Cors extends BaseConfig
{
    /**
     * @var array{
     *      allowedOrigins: list<string>,
     *      allowedOriginsPatterns: list<string>,
     *      supportsCredentials: bool,
     *      allowedHeaders: list<string>,
     *      exposedHeaders: list<string>,
     *      allowedMethods: list<string>,
     *      maxAge: int,
     *  }
     */
    public array $default = [
        'allowedOrigins'         => [
            'http://localhost:5173',
            'http://127.0.0.1:5173',
            'http://localhost:8443',
            'http://127.0.0.1:8443',
            'http://localhost:3000',
        ],
        'allowedOriginsPatterns' => [],
        'supportsCredentials'    => true,
        'allowedHeaders'         => ['Content-Type', 'Authorization', 'X-Requested-With', 'X-Kode-Akses'],
        'exposedHeaders'         => [],
        'allowedMethods'         => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        'maxAge'                 => 7200,
    ];

    public function __construct()
    {
        parent::__construct();

        $configuredOrigins = trim((string) env('CORS_ALLOWED_ORIGINS', ''));
        if ($configuredOrigins !== '') {
            $origins = array_values(array_unique(array_filter(
                array_map('trim', explode(',', $configuredOrigins)),
                static fn (string $origin): bool => $origin !== ''
            )));

            if (in_array('*', $origins, true)) {
                throw new \RuntimeException('CORS_ALLOWED_ORIGINS must not contain a wildcard.');
            }

            $this->default['allowedOrigins'] = $origins;
        } elseif (ENVIRONMENT === 'production') {
            $this->default['allowedOrigins'] = [];
        }
    }
}
