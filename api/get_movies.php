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
            $result = $tmdb->movie->getPopular($page);
            break;
        case 'top_rated':
            $result = $tmdb->movie->getTopRated($page);
            break;
        case 'now_playing':
            $result = $tmdb->movie->getNowPlaying($page);
            break;
        case 'upcoming':
            $result = $tmdb->movie->getUpcoming($page);
            break;
        default:
            $result = $tmdb->movie->getPopular($page);
    }
    
    echo json_encode($result);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch movies']);
}
?>