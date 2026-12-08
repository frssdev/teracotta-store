<?php
declare(strict_types=1);

require_once __DIR__ . '/database.php';

function terracotta_start_session(): void
{
    header('Cache-Control: no-store, private');
    header('Pragma: no-cache');
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    $isSecure = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    session_set_cookie_params([
        'httponly' => true,
        'secure' => $isSecure,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function terracotta_csrf_token(): string
{
    terracotta_start_session();
    if (!isset($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }

    return $_SESSION['csrf_token'];
}

function terracotta_verify_csrf(?string $token): bool
{
    terracotta_start_session();
    return isset($_SESSION['csrf_token'])
        && is_string($token)
        && hash_equals($_SESSION['csrf_token'], $token);
}

function terracotta_escape(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function terracotta_require_admin(): void
{
    terracotta_start_session();
    if (!isset($_SESSION['admin_id'])) {
        header('Location: login.php');
        exit;
    }
}
