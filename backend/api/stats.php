<?php
require_once __DIR__ . '/../bootstrap.php';

currentUser();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonError('Method not allowed.', 405);
}

$pdo = db();

$totalSignups = (int) $pdo->query("SELECT COUNT(*) FROM events WHERE event_type = 'signup'")->fetchColumn();
$totalPurchases = (int) $pdo->query("SELECT COUNT(*) FROM events WHERE event_type = 'purchase'")->fetchColumn();
$totalRevenue = (float) $pdo->query("SELECT COALESCE(SUM(revenue),0) FROM events")->fetchColumn();
$activeToday = (int) $pdo->query("SELECT COUNT(*) FROM events WHERE event_type IN ('login','pageview') AND DATE(created_at) = CURDATE()")->fetchColumn();

$monthRevenue = (float) $pdo->query("
    SELECT COALESCE(SUM(revenue),0) FROM events
    WHERE MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE())
")->fetchColumn();

$conversionRate = $totalSignups > 0 ? round(($totalPurchases / $totalSignups) * 100, 1) : 0;

$timeline = $pdo->query("
    SELECT DATE(created_at) AS day, COUNT(*) AS events, COALESCE(SUM(revenue),0) AS revenue
    FROM events
    WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 29 DAY)
    GROUP BY DATE(created_at)
    ORDER BY day ASC
")->fetchAll();

$bySource = $pdo->query("
    SELECT source, COUNT(*) AS count FROM events GROUP BY source ORDER BY count DESC
")->fetchAll();

$byDevice = $pdo->query("
    SELECT device, COUNT(*) AS count FROM events GROUP BY device ORDER BY count DESC
")->fetchAll();

$topEventTypes = $pdo->query("
    SELECT event_type, COUNT(*) AS count, COALESCE(SUM(revenue),0) AS revenue
    FROM events GROUP BY event_type ORDER BY count DESC LIMIT 6
")->fetchAll();

$recentEvents = $pdo->query("
    SELECT id, event_type, source, device, revenue, meta, created_at
    FROM events ORDER BY id DESC LIMIT 10
")->fetchAll();

jsonResponse(true, '', [
    'totalSignups'   => $totalSignups,
    'totalPurchases' => $totalPurchases,
    'totalRevenue'   => $totalRevenue,
    'monthRevenue'   => $monthRevenue,
    'activeToday'    => $activeToday,
    'conversionRate' => $conversionRate,
    'timeline'       => $timeline,
    'bySource'       => $bySource,
    'byDevice'       => $byDevice,
    'topEventTypes'  => $topEventTypes,
    'recentEvents'   => $recentEvents,
]);
