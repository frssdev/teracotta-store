<?php
declare(strict_types=1);

require_once __DIR__ . '/../includes/database.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function terracotta_json_error(string $message, int $status): void
{
    http_response_code($status);
    echo json_encode(['error' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    terracotta_json_error('Metode request tidak didukung.', 405);
}

$payload = json_decode(file_get_contents('php://input'), true);
if (!is_array($payload)) {
    terracotta_json_error('Data pesanan tidak valid.', 400);
}

$buyerName = trim((string) ($payload['buyerName'] ?? ''));
$gameId = (string) ($payload['gameId'] ?? '');
$userId = trim((string) ($payload['userId'] ?? ''));
$serverId = trim((string) ($payload['serverId'] ?? ''));
$itemId = (string) ($payload['itemId'] ?? '');
$orderNumber = (string) ($payload['nomorPesanan'] ?? '');

if ($buyerName === '' || !preg_match('/\A.{1,100}\z/us', $buyerName) || preg_match('/[\x00-\x1F\x7F]/', $buyerName)) {
    terracotta_json_error('Nama pembeli wajib diisi (maksimal 100 karakter).', 422);
}
if (!preg_match('/^\d{6,12}$/', $userId)) {
    terracotta_json_error('User ID harus terdiri dari 6 sampai 12 angka.', 422);
}
if (!preg_match('/^TRC-\d{8}-(?:[a-f0-9]{16}|\d{4})$/i', $orderNumber)) {
    terracotta_json_error('Nomor pesanan tidak valid.', 422);
}

$games = [
    'minecraft' => [
        'name' => 'Minecraft',
        'requires_server' => false,
        'items' => [
            'mc-320' => ['name' => '320 Minecoins', 'price' => 15000],
            'mc-1020' => ['name' => '1.020 Minecoins', 'price' => 45000],
            'mc-1720' => ['name' => '1.720 Minecoins', 'price' => 75000],
        ],
    ],
    'mobile-legends' => [
        'name' => 'Mobile Legends',
        'requires_server' => true,
        'items' => [
            'ml-86' => ['name' => '86 Diamond', 'price' => 20000],
            'ml-172' => ['name' => '172 Diamond', 'price' => 39000],
            'ml-257' => ['name' => '257 Diamond', 'price' => 58000],
        ],
    ],
    'free-fire' => [
        'name' => 'Free Fire',
        'requires_server' => false,
        'items' => [
            'ff-70' => ['name' => '70 Diamond', 'price' => 10000],
            'ff-140' => ['name' => '140 Diamond', 'price' => 19000],
            'ff-355' => ['name' => '355 Diamond', 'price' => 47000],
        ],
    ],
    'genshin-impact' => [
        'name' => 'Genshin Impact',
        'requires_server' => true,
        'items' => [
            'gi-60' => ['name' => '60 Genesis Crystal', 'price' => 16000],
            'gi-300' => ['name' => '300 Genesis Crystal', 'price' => 79000],
            'gi-980' => ['name' => '980 Genesis Crystal', 'price' => 249000],
        ],
    ],
];

if (!isset($games[$gameId], $games[$gameId]['items'][$itemId])) {
    terracotta_json_error('Game atau nominal tidak tersedia.', 422);
}

$game = $games[$gameId];
if ($game['requires_server'] && !preg_match('/^\d{3,5}$/', $serverId)) {
    terracotta_json_error('Server ID harus terdiri dari 3 sampai 5 angka.', 422);
}
if (!$game['requires_server']) {
    $serverId = '';
} elseif (!preg_match('/^\d{3,5}$/', $serverId)) {
    terracotta_json_error('Server ID harus terdiri dari 3 sampai 5 angka.', 422);
}

$item = $game['items'][$itemId];
$serviceFee = 1000;
$total = $item['price'] + $serviceFee;

try {
    $statement = terracotta_db()->prepare(
        'INSERT INTO orders (
            order_number, buyer_name, game_id, game_name, game_user_id, server_id,
            item_id, item_name, item_price, service_fee, total_amount, payment_method, status
        ) VALUES (
            :order_number, :buyer_name, :game_id, :game_name, :game_user_id, :server_id,
            :item_id, :item_name, :item_price, :service_fee, :total_amount, :payment_method, :status
        )'
    );
    $statement->execute([
        'order_number' => $orderNumber,
        'buyer_name' => $buyerName,
        'game_id' => $gameId,
        'game_name' => $game['name'],
        'game_user_id' => $userId,
        'server_id' => $serverId === '' ? null : $serverId,
        'item_id' => $itemId,
        'item_name' => $item['name'],
        'item_price' => $item['price'],
        'service_fee' => $serviceFee,
        'total_amount' => $total,
        'payment_method' => 'QRIS_SIMULASI',
        'status' => 'SIMULASI_BERHASIL',
    ]);
} catch (PDOException $error) {
    error_log('Terracotta Store order insert failed: ' . $error->getMessage());
    terracotta_json_error('Pesanan tidak dapat disimpan. Coba lagi.', 500);
}

http_response_code(201);
echo json_encode(['saved' => true], JSON_UNESCAPED_UNICODE);
