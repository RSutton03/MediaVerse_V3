<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../src/TMDBapi.php';

$tmdb = new TMDBapi();

$query = $_GET['query'] ?? '';

if (empty($query)) {
    echo json_encode(['movie_results' => [], 'tv_results' => [], 'person_results' => []]);
    exit;
}

try {
    // Search movies
    $movieResults = $tmdb->movie->getSearchResults($query, 1);
    
    // Search TV shows
    $tvResults = $tmdb->tv->getSearchResults($query, 1);
    
    // Search actors
    $actorResults = $tmdb->actor->getSearchResults($query, 1);
    
    echo json_encode([
        'movie_results' => $movieResults['results'] ?? [],
        'tv_results' => $tvResults['results'] ?? [],
        'person_results' => $actorResults['results'] ?? []
    ]);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Search failed']);
}
?>