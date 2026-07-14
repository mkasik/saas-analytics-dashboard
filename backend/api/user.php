<?php
require_once __DIR__ . '/../bootstrap.php';

$admin = requireRole(['admin']);

$id = (int) ($_GET['id'] ?? 0);
if (!$id) {
    jsonError('Missing user id.');
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'PUT') {
    $body = requestBody();
    $name = trim($body['name'] ?? '');
    $email = trim($body['email'] ?? '');
    $password = $body['password'] ?? '';
    $role = in_array($body['role'] ?? '', ['admin', 'editor', 'viewer'], true) ? $body['role'] : 'viewer';
    $status = isset($body['status']) ? (int) $body['status'] : 1;

    if (!$name || !$email) {
        jsonError('Name and email are required.');
    }
    if ($password && strlen($password) < 6) {
        jsonError('Password must be at least 6 characters.');
    }

    $dup = db()->prepare("SELECT id FROM users WHERE email = ? AND id != ?");
    $dup->execute([$email, $id]);
    if ($dup->fetch()) {
        jsonError('Another user already uses this email.', 409);
    }

    if ($id === (int) $admin['id'] && $role !== 'admin') {
        jsonError('You cannot remove your own admin role.');
    }
    if ($id === (int) $admin['id'] && $status !== 1) {
        jsonError('You cannot deactivate your own account.');
    }

    if ($password) {
        $hash = password_hash($password, PASSWORD_DEFAULT);
        db()->prepare("UPDATE users SET name=?, email=?, password=?, role=?, status=? WHERE id=?")
            ->execute([$name, $email, $hash, $role, $status, $id]);
    } else {
        db()->prepare("UPDATE users SET name=?, email=?, role=?, status=? WHERE id=?")
            ->execute([$name, $email, $role, $status, $id]);
    }

    jsonResponse(true, 'User updated.');
}

if ($method === 'DELETE') {
    if ($id === (int) $admin['id']) {
        jsonError('You cannot delete your own account.');
    }
    db()->prepare("DELETE FROM users WHERE id = ?")->execute([$id]);
    jsonResponse(true, 'User deleted.');
}

jsonError('Method not allowed.', 405);
