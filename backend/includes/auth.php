<?php
require_once __DIR__ . '/jwt.php';
require_once __DIR__ . '/response.php';
require_once __DIR__ . '/../db.php';

function currentUser(): array {
    $token = bearerToken();
    if (!$token) {
        jsonError('Not authorized, no token provided.', 401);
    }

    $payload = verifyToken($token);
    if (!$payload || empty($payload['sub'])) {
        jsonError('Not authorized, invalid or expired token.', 401);
    }

    $stmt = db()->prepare("SELECT id, name, email, role, status FROM users WHERE id = ?");
    $stmt->execute([$payload['sub']]);
    $user = $stmt->fetch();

    if (!$user || (int) $user['status'] !== 1) {
        jsonError('Account is inactive or no longer exists.', 401);
    }

    return $user;
}

function requireRole(array $allowedRoles): array {
    $user = currentUser();
    if (!in_array($user['role'], $allowedRoles, true)) {
        jsonError('You do not have permission to perform this action.', 403);
    }
    return $user;
}
