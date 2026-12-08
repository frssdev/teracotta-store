<?php
declare(strict_types=1);

require_once __DIR__ . '/../includes/admin_auth.php';
terracotta_start_session();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    http_response_code(405);
    exit('Request tidak valid.');
}
if (!terracotta_verify_csrf($_POST['csrf_token'] ?? null)) {
    http_response_code(403);
    exit('Token keamanan tidak valid.');
}

$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $cookie = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000, $cookie['path'], $cookie['domain'], $cookie['secure'], $cookie['httponly']);
}
session_destroy();
header('Location: login.php');
exit;
