<?php
require_once __DIR__ . '/../config.php';
require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../includes/response.php';
require_once __DIR__ . '/../includes/jwt.php';
require_once __DIR__ . '/../includes/auth.php';

header('Access-Control-Allow-Origin: ' . CORS_ORIGIN);

requireRole(['admin', 'editor']);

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

$stmt = db()->prepare("SELECT id, event_type, source, device, revenue, meta, created_at FROM events $whereSql ORDER BY created_at DESC LIMIT 10000");
$stmt->execute($params);

header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="events_export.csv"');

$out = fopen('php://output', 'w');
fputcsv($out, ['ID', 'Event Type', 'Source', 'Device', 'Revenue', 'Meta', 'Created At']);
while ($row = $stmt->fetch()) {
    fputcsv($out, [$row['id'], $row['event_type'], $row['source'], $row['device'], $row['revenue'], $row['meta'], $row['created_at']]);
}
fclose($out);
exit;
