<?php
require_once __DIR__ . '/../vendor/autoload.php';

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

function generateToken(int $userId, string $role): string {
    $now = time();
    $payload = [
        'sub'  => $userId,
        'role' => $role,
        'iat'  => $now,
        'exp'  => $now + JWT_TTL,
    ];
    return JWT::encode($payload, JWT_SECRET, 'HS256');
}

function verifyToken(string $token): ?array {
    try {
        $decoded = JWT::decode($token, new Key(JWT_SECRET, 'HS256'));
        return (array) $decoded;
    } catch (Exception $e) {
        return null;
    }
}

function bearerToken(): ?string {
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
    if (preg_match('/Bearer\s+(.*)$/i', $header, $matches)) {
        return trim($matches[1]);
    }
    return null;
}
