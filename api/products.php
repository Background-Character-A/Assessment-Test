<?php
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    json_out(['error' => 'Method not allowed. Use GET.'], 405);
}

$rows = db()
    ->query('SELECT product_id AS id, product_name AS name, price FROM products ORDER BY product_id')
    ->fetchAll();

json_out($rows);
