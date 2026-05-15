<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../src/TMDBapi.php';

$tmdb = new TMDBapi();

$type = $_GET['type'] ?? 'popular';
$page = intval($_GET['page'] ?? 1);

try {
    switch($type) {
        case 'popular':
            $result = $tmdb->tv->getPopular($page);
            break;
        case 'top_rated':
            $result = $tmdb->tv->getTopRated($page);
            break;
        case 'on_the_air':
            $result = $tmdb->tv->getOnTheAir($page);
            break;
        case 'airing_today':
            $result = $tmdb->tv->getAiringToday($page);
            break;
        default:
            $result = $tmdb->tv->getPopular($page);
    }
    
    echo json_encode($result);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch TV shows']);
}
?>