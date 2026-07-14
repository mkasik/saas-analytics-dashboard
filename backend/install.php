<?php
/**
 * Pulseboard – Database Installer
 * Run this ONCE then DELETE or RENAME this file.
 */
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_NAME', getenv('DB_NAME') ?: 'saasanalytics');
define('DB_USER', getenv('DB_USER') ?: 'your_db_user');
define('DB_PASS', getenv('DB_PASS') ?: 'your_db_password');

$errors  = [];
$success = [];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $pdo = new PDO(
            "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
            DB_USER, DB_PASS,
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );
        $success[] = 'Database connection successful.';

        $sql = "
        SET NAMES utf8mb4;

        CREATE TABLE IF NOT EXISTS `users` (
            `id`         int(11) NOT NULL AUTO_INCREMENT,
            `name`       varchar(100) NOT NULL,
            `email`      varchar(100) NOT NULL,
            `password`   varchar(255) NOT NULL,
            `role`       enum('admin','editor','viewer') NOT NULL DEFAULT 'viewer',
            `status`     tinyint(1) NOT NULL DEFAULT 1,
            `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            UNIQUE KEY `email` (`email`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS `events` (
            `id`         bigint(20) NOT NULL AUTO_INCREMENT,
            `event_type` varchar(50) NOT NULL,
            `source`     varchar(50) NOT NULL DEFAULT 'direct',
            `device`     varchar(20) NOT NULL DEFAULT 'desktop',
            `revenue`    decimal(10,2) NOT NULL DEFAULT 0.00,
            `meta`       varchar(255) DEFAULT NULL,
            `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            KEY `idx_event_type` (`event_type`),
            KEY `idx_created_at` (`created_at`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
        ";

        foreach (array_filter(array_map('trim', explode(';', $sql))) as $query) {
            if ($query) $pdo->exec($query);
        }
        $success[] = 'Tables created successfully.';

        $adminName  = trim($_POST['admin_name'] ?? 'Admin');
        $adminEmail = trim($_POST['admin_email'] ?? '');
        $adminPass  = trim($_POST['admin_password'] ?? '');

        if (!$adminEmail || !$adminPass) {
            $errors[] = 'Admin email and password are required.';
        } else {
            $check = $pdo->prepare("SELECT id FROM users WHERE email=?");
            $check->execute([$adminEmail]);
            if ($check->fetch()) {
                $success[] = 'Admin user already exists, skipped.';
            } else {
                $hash = password_hash($adminPass, PASSWORD_DEFAULT);
                $pdo->prepare("INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)")
                    ->execute([$adminName, $adminEmail, $hash, 'admin']);
                $success[] = 'Admin user "' . htmlspecialchars($adminEmail) . '" created.';
            }
        }

    } catch (PDOException $e) {
        $errors[] = 'DB Error: ' . $e->getMessage();
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Install – Pulseboard API</title>
<style>
    body { font-family: -apple-system, sans-serif; background: #0f172a; color: #e2e8f0; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; }
    .card { background: #1e293b; border-radius: 12px; padding: 32px; width: 100%; max-width: 380px; }
    h1 { font-size: 18px; margin: 0 0 4px; }
    p.sub { color: #94a3b8; font-size: 13px; margin: 0 0 20px; }
    label { font-size: 12px; font-weight: 600; color: #94a3b8; display: block; margin-bottom: 4px; }
    input { width: 100%; box-sizing: border-box; padding: 10px 12px; margin-bottom: 14px; border-radius: 8px; border: 1px solid #334155; background: #0f172a; color: #e2e8f0; }
    button { width: 100%; padding: 11px; border-radius: 8px; border: none; background: #14b8a6; color: #05221e; font-weight: 700; cursor: pointer; }
    .msg { padding: 8px 12px; border-radius: 8px; font-size: 13px; margin-bottom: 8px; }
    .err { background: #450a0a; color: #fca5a5; }
    .ok { background: #052e2b; color: #5eead4; }
    a.btn { display: block; text-align: center; text-decoration: none; }
</style>
</head>
<body>
<div class="card">
    <h1>Pulseboard API</h1>
    <p class="sub">Database installation</p>

    <?php foreach ($errors as $e): ?><div class="msg err"><?= $e ?></div><?php endforeach; ?>
    <?php foreach ($success as $s): ?><div class="msg ok"><?= $s ?></div><?php endforeach; ?>

    <?php if ($success && !$errors): ?>
        <div class="msg err">Security: delete or rename install.php now, then run <code>php seed.php</code> for demo data.</div>
    <?php else: ?>
    <form method="POST">
        <label>Admin Name</label>
        <input type="text" name="admin_name" value="Mk Asik">
        <label>Admin Email</label>
        <input type="email" name="admin_email" required>
        <label>Admin Password</label>
        <input type="password" name="admin_password" placeholder="Min 6 chars" required>
        <button type="submit">Install &amp; Create Admin</button>
    </form>
    <?php endif; ?>
</div>
</body>
</html>
