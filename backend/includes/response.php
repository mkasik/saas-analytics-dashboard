<?php
function jsonResponse(bool $success, string $message = '', $data = null, int $status = 200): void {
    http_response_code($status);
    echo json_encode(['success' => $success, 'message' => $message, 'data' => $data]);
    exit;
}

function jsonError(string $message, int $status = 400): void {
    jsonResponse(false, $message, null, $status);
}

function requestBody(): array {
    $raw = file_get_contents('php://input');
    if (!$raw) return [];
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}
