<?php
/**
 * Generates ~90 days of realistic demo event data.
 * Run once from the CLI: php seed.php
 */
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/db.php';

$eventTypes = ['pageview', 'signup', 'login', 'purchase', 'upgrade', 'churn'];
$eventWeights = [55, 8, 20, 6, 4, 2]; // relative frequency
$sources = ['organic', 'referral', 'paid', 'direct', 'social'];
$devices = ['desktop', 'mobile', 'tablet'];
$plans = ['Starter', 'Pro', 'Business', 'Enterprise'];

function weightedPick(array $items, array $weights) {
    $total = array_sum($weights);
    $rand = mt_rand(1, $total);
    $acc = 0;
    foreach ($items as $i => $item) {
        $acc += $weights[$i];
        if ($rand <= $acc) return $item;
    }
    return $items[0];
}

$pdo = db();
$stmt = $pdo->prepare(
    "INSERT INTO events (event_type, source, device, revenue, meta, created_at) VALUES (?,?,?,?,?,?)"
);

$totalInserted = 0;
$days = 90;

for ($d = $days; $d >= 0; $d--) {
    $date = new DateTime("-$d days");
    $isWeekend = in_array((int) $date->format('N'), [6, 7], true);
    $baseCount = $isWeekend ? mt_rand(25, 55) : mt_rand(60, 140);

    for ($i = 0; $i < $baseCount; $i++) {
        $type = weightedPick($eventTypes, $eventWeights);
        $source = $sources[array_rand($sources)];
        $device = weightedPick($devices, [50, 40, 10]);

        $revenue = 0;
        $meta = null;

        if ($type === 'purchase') {
            $plan = $plans[array_rand($plans)];
            $revenue = ['Starter' => 990, 'Pro' => 2490, 'Business' => 5990, 'Enterprise' => 14990][$plan];
            $meta = $plan;
        } elseif ($type === 'upgrade') {
            $plan = $plans[array_rand($plans)];
            $revenue = round(mt_rand(500, 5000) / 10) * 10;
            $meta = 'Upgraded to ' . $plan;
        } elseif ($type === 'pageview') {
            $meta = ['/dashboard', '/pricing', '/docs', '/settings', '/reports'][array_rand([0, 1, 2, 3, 4])];
        }

        $randomSecond = mt_rand(0, 86399);
        $timestamp = (clone $date)->setTime(0, 0, 0)->modify("+$randomSecond seconds");

        $stmt->execute([$type, $source, $device, $revenue, $meta, $timestamp->format('Y-m-d H:i:s')]);
        $totalInserted++;
    }
}

echo "Seeded {$totalInserted} events across " . ($days + 1) . " days.\n";
