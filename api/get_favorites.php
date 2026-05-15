<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

session_start();

if (!isset($_SESSION['session_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Not logged in']);
    exit;
}

// For demo purposes, return empty favorites
// In a real implementation, this would use the UserAuth class to fetch from TMDB
echo json_encode([
    'results' => [],
    'total_results' => 0,
    'total_pages' => 0
]);
?>