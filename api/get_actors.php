<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../src/TMDBapi.php';

$tmdb = new TMDBapi();

$page = intval($_GET['page'] ?? 1);

try {
    $result = $tmdb->actor->getPopular($page);
    echo json_encode($result);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch actors']);
}
?>