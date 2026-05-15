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
    echo json_encode(['error' => 'Movie ID required']);
    exit;
}

try {
    // Get movie details
    $movie = $tmdb->movie->getDetails($id);
    
    // Get additional data
    $videos = $tmdb->movie->getVideos($id);
    $credits = $tmdb->movie->getCredits($id);
    $providers = $tmdb->movie->getProviders($id);
    $similar = $tmdb->movie->getSimilar($id);
    $recommendations = $tmdb->movie->getRecommendations($id);
    
    // Get movie collection if it exists
    $collection = null;
    if (isset($movie['belongs_to_collection']) && $movie['belongs_to_collection']) {
        try {
            $collectionId = $movie['belongs_to_collection']['id'];
            $collection = $tmdb->makeRequest("collection/" . $collectionId);
        } catch (Exception $e) {
            $collection = null;
        }
    }
    
    // Combine the data
    $movie['videos'] = $videos;
    $movie['credits'] = $credits;
    $movie['watch_providers'] = $providers;
    $movie['similar'] = $similar;
    $movie['recommendations'] = $recommendations;
    $movie['collection_details'] = $collection;
    
    echo json_encode($movie);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch movie details']);
}
?>