<?php
require_once __DIR__ . '/../bootstrap.php';

requireRole(['admin']);

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $users = db()->query("SELECT id, name, email, role, status, created_at FROM users ORDER BY created_at DESC")->fetchAll();
    jsonResponse(true, '', ['users' => $users]);
}

if ($method === 'POST') {
    $body = requestBody();
    $name = trim($body['name'] ?? '');
    $email = trim($body['email'] ?? '');
    $password = $body['password'] ?? '';
    $role = in_array($body['role'] ?? '', ['admin', 'editor', 'viewer'], true) ? $body['role'] : 'viewer';

    if (!$name || !$email || !$password) {
        jsonError('Name, email and password are required.');
    }
    if (strlen($password) < 6) {
        jsonError('Password must be at least 6 characters.');
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonError('Invalid email address.');
    }

    $dup = db()->prepare("SELECT id FROM users WHERE email = ?");
    $dup->execute([$email]);
    if ($dup->fetch()) {
        jsonError('A user with this email already exists.', 409);
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    db()->prepare("INSERT INTO users (name, email, password, role) VALUES (?,?,?,?)")
        ->execute([$name, $email, $hash, $role]);

    jsonResponse(true, 'User created.', null, 201);
}

jsonError('Method not allowed.', 405);
