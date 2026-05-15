<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

session_start();

if (!isset($_SESSION['session_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Not logged in']);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
$movieId = intval($input['movie_id'] ?? 0);
$watchlist = $input['watchlist'] ?? false;

if (!$movieId) {
    http_response_code(400);
    echo json_encode(['error' => 'Movie ID required']);
    exit;
}

// For demo purposes, always return success
// In a real implementation, this would use the UserAuth class
echo json_encode([
    'success' => true,
    'message' => $watchlist ? 'Added to watchlist' : 'Removed from watchlist'
]);
?>