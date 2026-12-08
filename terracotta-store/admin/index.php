<?php
declare(strict_types=1);

require_once __DIR__ . '/../includes/admin_auth.php';
terracotta_require_admin();

$pageSize = 50;
$page = filter_input(INPUT_GET, 'page', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
$page = $page === false || $page === null ? 1 : $page;
$totalOrders = (int) terracotta_db()->query('SELECT COUNT(*) FROM orders')->fetchColumn();
$totalPages = max(1, (int) ceil($totalOrders / $pageSize));
$page = min($page, $totalPages);
$offset = ($page - 1) * $pageSize;
$statement = terracotta_db()->prepare(
    'SELECT order_number, buyer_name, game_name, game_user_id, server_id, item_name,
            total_amount, payment_method, status, created_at
     FROM orders
     ORDER BY created_at DESC, id DESC
     LIMIT :limit OFFSET :offset'
);
$statement->bindValue('limit', $pageSize, PDO::PARAM_INT);
$statement->bindValue('offset', $offset, PDO::PARAM_INT);
$statement->execute();
$orders = $statement->fetchAll();
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Daftar Transaksi — Terracotta Store</title>
  <link rel="stylesheet" href="../css/style.css">
  <link rel="stylesheet" href="../css/admin.css">
</head>
<body class="admin-page admin-dashboard">
  <header class="admin-topbar">
    <a class="brand" href="../index.html"><span class="brand-mark" aria-hidden="true">T</span><span>Terracotta Store</span></a>
    <div class="admin-user">
      <span><?= terracotta_escape((string) $_SESSION['admin_username']) ?></span>
      <form method="post" action="logout.php">
        <input type="hidden" name="csrf_token" value="<?= terracotta_escape(terracotta_csrf_token()) ?>">
        <button class="button button-ghost" type="submit">Keluar</button>
      </form>
    </div>
  </header>
  <main class="admin-content">
    <p class="eyebrow">Mode simulasi</p>
    <h1>Transaksi pembeli</h1>
    <p class="admin-disclaimer">Semua catatan di bawah adalah pembayaran simulasi, bukan transaksi atau pembayaran sungguhan.</p>
    <p class="admin-count">Total <?= number_format($totalOrders, 0, ',', '.') ?> pesanan simulasi</p>
    <div class="admin-table-wrap">
      <table class="admin-table">
        <thead>
          <tr>
            <th>No. pesanan</th><th>Nama pembeli</th><th>Game</th><th>User ID</th><th>Server ID</th>
            <th>Nominal</th><th>Total simulasi</th><th>Status</th><th>Waktu</th>
          </tr>
        </thead>
        <tbody>
          <?php if (!$orders): ?>
            <tr><td class="admin-empty" colspan="9">Belum ada transaksi simulasi.</td></tr>
          <?php else: ?>
            <?php foreach ($orders as $order): ?>
              <tr>
                <td><?= terracotta_escape($order['order_number']) ?></td>
                <td><?= terracotta_escape($order['buyer_name']) ?></td>
                <td><?= terracotta_escape($order['game_name']) ?></td>
                <td><?= terracotta_escape($order['game_user_id']) ?></td>
                <td><?= terracotta_escape($order['server_id'] ?? '—') ?></td>
                <td><?= terracotta_escape($order['item_name']) ?></td>
                <td>Rp <?= number_format((int) $order['total_amount'], 0, ',', '.') ?></td>
                <td><span class="admin-status"><?= terracotta_escape($order['status']) ?></span></td>
                <td><?= terracotta_escape(date('d/m/Y H:i', strtotime($order['created_at']))) ?></td>
              </tr>
            <?php endforeach; ?>
          <?php endif; ?>
        </tbody>
      </table>
    </div>
    <?php if ($totalPages > 1): ?>
      <nav class="admin-pagination" aria-label="Halaman transaksi">
        <?php if ($page > 1): ?><a class="button button-ghost" href="?page=<?= $page - 1 ?>">← Sebelumnya</a><?php endif; ?>
        <span>Halaman <?= $page ?> dari <?= $totalPages ?></span>
        <?php if ($page < $totalPages): ?><a class="button button-ghost" href="?page=<?= $page + 1 ?>">Berikutnya →</a><?php endif; ?>
      </nav>
    <?php endif; ?>
  </main>
</body>
</html>
