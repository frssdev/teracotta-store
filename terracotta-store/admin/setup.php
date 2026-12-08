<?php
declare(strict_types=1);

require_once __DIR__ . '/../includes/admin_auth.php';
terracotta_start_session();

$errorMessage = '';
$adminExists = (int) terracotta_db()->query('SELECT COUNT(*) FROM admins')->fetchColumn() > 0;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if ($adminExists) {
        header('Location: login.php');
        exit;
    }
    if (!terracotta_verify_csrf($_POST['csrf_token'] ?? null)) {
        $errorMessage = 'Sesi setup kedaluwarsa. Muat ulang halaman dan coba lagi.';
    } else {
        $username = trim((string) ($_POST['username'] ?? ''));
        $password = (string) ($_POST['password'] ?? '');
        $confirmation = (string) ($_POST['password_confirmation'] ?? '');
        if (!preg_match('/^[a-zA-Z0-9._-]{3,50}$/', $username)) {
            $errorMessage = 'Username harus 3–50 karakter: huruf, angka, titik, garis bawah, atau tanda hubung.';
        } elseif (strlen($password) < 12) {
            $errorMessage = 'Password harus memiliki minimal 12 karakter.';
        } elseif ($password !== $confirmation) {
            $errorMessage = 'Konfirmasi password tidak cocok.';
        } else {
            $statement = terracotta_db()->prepare(
                'INSERT INTO admins (username, password_hash) VALUES (:username, :password_hash)'
            );
            $statement->execute([
                'username' => $username,
                'password_hash' => password_hash($password, PASSWORD_DEFAULT),
            ]);
            header('Location: login.php?setup=success');
            exit;
        }
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Setup Admin — Terracotta Store</title>
  <link rel="stylesheet" href="../css/style.css">
  <link rel="stylesheet" href="../css/admin.css">
</head>
<body class="admin-page">
  <main class="admin-auth-card">
    <a class="brand" href="../index.html"><span class="brand-mark" aria-hidden="true">T</span><span>Terracotta Store</span></a>
    <p class="eyebrow">Pengaturan awal</p>
    <h1>Buat akun admin</h1>
    <?php if ($adminExists): ?>
      <p>Akun admin sudah dibuat. Setup tidak dapat digunakan lagi.</p>
      <a class="button button-primary" href="login.php">Ke halaman login</a>
    <?php else: ?>
      <p>Buat akun admin pertama. Password minimal 12 karakter.</p>
      <?php if ($errorMessage !== ''): ?><p class="admin-error" role="alert"><?= terracotta_escape($errorMessage) ?></p><?php endif; ?>
      <form method="post" class="admin-form">
        <input type="hidden" name="csrf_token" value="<?= terracotta_escape(terracotta_csrf_token()) ?>">
        <label>Username<input name="username" required minlength="3" maxlength="50" autocomplete="username"></label>
        <label>Password<input name="password" type="password" required minlength="12" autocomplete="new-password"></label>
        <label>Ulangi password<input name="password_confirmation" type="password" required minlength="12" autocomplete="new-password"></label>
        <button class="button button-primary" type="submit">Buat akun</button>
      </form>
    <?php endif; ?>
  </main>
</body>
</html>
