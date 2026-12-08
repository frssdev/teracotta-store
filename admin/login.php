<?php
declare(strict_types=1);

require_once __DIR__ . '/../includes/admin_auth.php';
terracotta_start_session();

if (isset($_SESSION['admin_id'])) {
    header('Location: index.php');
    exit;
}

$errorMessage = isset($_GET['setup']) ? 'Akun admin berhasil dibuat. Silakan login.' : '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!terracotta_verify_csrf($_POST['csrf_token'] ?? null)) {
        $errorMessage = 'Sesi login kedaluwarsa. Muat ulang halaman dan coba lagi.';
    } else {
        $username = trim((string) ($_POST['username'] ?? ''));
        $password = (string) ($_POST['password'] ?? '');
        $statement = terracotta_db()->prepare(
            'SELECT id, username, password_hash FROM admins WHERE username = :username LIMIT 1'
        );
        $statement->execute(['username' => $username]);
        $admin = $statement->fetch();
        if ($admin && password_verify($password, $admin['password_hash'])) {
            session_regenerate_id(true);
            $_SESSION['admin_id'] = (int) $admin['id'];
            $_SESSION['admin_username'] = $admin['username'];
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
            header('Location: index.php');
            exit;
        }
        $errorMessage = 'Username atau password salah.';
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Login Admin — Terracotta Store</title>
  <link rel="stylesheet" href="../css/style.css">
  <link rel="stylesheet" href="../css/admin.css">
</head>
<body class="admin-page">
  <main class="admin-auth-card">
    <a class="brand" href="../index.html"><span class="brand-mark" aria-hidden="true">T</span><span>Terracotta Store</span></a>
    <p class="eyebrow">Area admin</p>
    <h1>Login admin</h1>
    <?php if ($errorMessage !== ''): ?><p class="<?= isset($_GET['setup']) ? 'admin-notice' : 'admin-error' ?>" role="alert"><?= terracotta_escape($errorMessage) ?></p><?php endif; ?>
    <form method="post" class="admin-form">
      <input type="hidden" name="csrf_token" value="<?= terracotta_escape(terracotta_csrf_token()) ?>">
      <label>Username<input name="username" required maxlength="50" autocomplete="username"></label>
      <label>Password<input name="password" type="password" required autocomplete="current-password"></label>
      <button class="button button-primary" type="submit">Masuk</button>
    </form>
    <a class="admin-back-link" href="../index.html">← Kembali ke toko simulasi</a>
  </main>
</body>
</html>
