<?php

namespace App\Libraries;

use Config\Email as EmailConfig;
use Config\Services;

class AdminEmailNotifier
{
    private EmailConfig $config;

    public function __construct(?EmailConfig $config = null)
    {
        $this->config = $config ?? config(EmailConfig::class);
    }

    public function isConfigured(): bool
    {
        return $this->config->protocol === 'smtp'
            && filter_var($this->config->fromEmail, FILTER_VALIDATE_EMAIL) !== false
            && trim($this->config->SMTPHost) !== ''
            && $this->config->SMTPPort > 0
            && $this->config->SMTPPort <= 65535;
    }

    public function send(string $recipient, string $subject, string $message): bool
    {
        if (! $this->isConfigured() || filter_var($recipient, FILTER_VALIDATE_EMAIL) === false) {
            return false;
        }

        $email = Services::email();
        $email->clear(true);
        $email->setFrom($this->config->fromEmail, $this->config->fromName);
        $email->setTo($recipient);
        $email->setSubject($subject);
        $email->setMessage($message);

        return $email->send();
    }
}
