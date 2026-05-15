<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../src/TMDBapi.php';

$tmdb = new TMDBapi();

$id = intval($_GET['id'] ?? 0);

if (!$id) {
    http_response_code(400);
    echo json_encode(['error' => 'Actor ID required']);
    exit;
}

try {
    // Get basic actor details
    $actor = $tmdb->actor->getDetails($id);
    
    // Get additional data
    $movieCredits = $tmdb->actor->getMovieCredits($id);
    $tvCredits = $tmdb->actor->getTvCredits($id);
    
    // Combine the data
    $actor['movie_credits'] = $movieCredits;
    $actor['tv_credits'] = $tvCredits;
    
    echo json_encode($actor);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch actor details']);
}
?>