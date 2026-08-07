<?php
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $rows = db()->query(
        'SELECT o.order_id, o.customer_name, o.total_amount, o.order_date,
                i.product_id, i.quantity, i.line_total, p.product_name
         FROM orders o
         LEFT JOIN order_items i ON i.order_id = o.order_id
         LEFT JOIN products p ON p.product_id = i.product_id
         ORDER BY o.order_id DESC'
    )->fetchAll();

    $orders = [];
    foreach ($rows as $r) {
        $id = (int)$r['order_id'];
        if (!isset($orders[$id])) {
            $orders[$id] = [
                'order_id' => $id,
                'customer_name' => $r['customer_name'],
                'total_amount' => (float)$r['total_amount'],
                'order_date' => $r['order_date'],
                'items' => [],
            ];
        }
        if ($r['product_id'] !== null) {
            $orders[$id]['items'][] = [
                'product_name' => $r['product_name'],
                'quantity' => (int)$r['quantity'],
                'line_total' => (float)$r['line_total'],
            ];
        }
    }
    json_out(array_values($orders));
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_out(['error' => 'Method not allowed. Use POST.'], 405);
}

$body = json_decode(file_get_contents('php://input'), true);
if (!is_array($body)) {
    json_out(['error' => 'Request body must be valid JSON.'], 400);
}

$name = trim((string)($body['customer_name'] ?? ''));
$items = $body['items'] ?? null;

if ($name === '') {
    json_out(['error' => 'Customer name is required.'], 422);
}
if (!is_array($items) || count($items) === 0) {
    json_out(['error' => 'Order has no items.'], 422);
}

$pdo = db();
$stmt = $pdo->prepare('SELECT product_id, price FROM products WHERE product_id = ?');
$total = 0.0;

foreach ($items as $item) {
    if (!is_array($item)) {
        json_out(['error' => 'Each item must be an object with product_id and quantity.'], 422);
    }
    $pid = (int)($item['product_id'] ?? 0);
    $qty = (int)($item['quantity'] ?? 0);
    if ($qty < 1 || $qty > 99) {
        json_out(['error' => 'Quantity for product ' . $pid . ' is out of range.'], 422);
    }
    $stmt->execute([$pid]);
    $row = $stmt->fetch();
    if (!$row) {
        json_out(['error' => 'Unknown product id: ' . $pid], 422);
    }
    $total += (float)$row['price'] * $qty;
}

if ($total <= 0) {
    json_out(['error' => 'Order total must be above zero.'], 422);
}

$total = round($total, 2);
$pdo->beginTransaction();
try {
    $ins = $pdo->prepare('INSERT INTO orders (customer_name, total_amount) VALUES (?, ?)');
    $ins->execute([$name, $total]);
    $orderId = (int)$pdo->lastInsertId();

    $itemStmt = $pdo->prepare('INSERT INTO order_items (order_id, product_id, quantity, line_total) VALUES (?, ?, ?, ?)');
    $priceStmt = $pdo->prepare('SELECT price FROM products WHERE product_id = ?');
    foreach ($items as $item) {
        $pid = (int)$item['product_id'];
        $qty = (int)$item['quantity'];
        $priceStmt->execute([$pid]);
        $itemStmt->execute([$orderId, $pid, $qty, round((float)$priceStmt->fetchColumn() * $qty, 2)]);
    }
    $pdo->commit();
} catch (Exception $e) {
    $pdo->rollBack();
    json_out(['error' => 'Could not save the order: ' . $e->getMessage()], 500);
}

json_out([
    'order_id' => $orderId,
    'total' => $total,
], 201);
