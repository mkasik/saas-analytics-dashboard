<?php
require_once __DIR__ . '/../bootstrap.php';

requireRole(['admin', 'editor']);

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonError('Method not allowed.', 405);
}

$where = [];
$params = [];

if (!empty($_GET['event_type'])) {
    $where[] = 'event_type = :event_type';
    $params['event_type'] = $_GET['event_type'];
}
if (!empty($_GET['source'])) {
    $where[] = 'source = :source';
    $params['source'] = $_GET['source'];
}
if (!empty($_GET['device'])) {
    $where[] = 'device = :device';
    $params['device'] = $_GET['device'];
}
if (!empty($_GET['date_from'])) {
    $where[] = 'created_at >= :date_from';
    $params['date_from'] = $_GET['date_from'] . ' 00:00:00';
}
if (!empty($_GET['date_to'])) {
    $where[] = 'created_at <= :date_to';
    $params['date_to'] = $_GET['date_to'] . ' 23:59:59';
}

$whereSql = $where ? 'WHERE ' . implode(' AND ', $where) : '';

$page = max(1, (int) ($_GET['page'] ?? 1));
$limit = min(100, max(1, (int) ($_GET['limit'] ?? 25)));
$offset = ($page - 1) * $limit;

$countStmt = db()->prepare("SELECT COUNT(*) FROM events $whereSql");
$countStmt->execute($params);
$total = (int) $countStmt->fetchColumn();

$stmt = db()->prepare("SELECT * FROM events $whereSql ORDER BY created_at DESC LIMIT $limit OFFSET $offset");
$stmt->execute($params);
$rows = $stmt->fetchAll();

jsonResponse(true, '', [
    'events' => $rows,
    'page'   => $page,
    'pages'  => (int) ceil($total / $limit),
    'total'  => $total,
]);
