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
    echo json_encode(['error' => 'TV Show ID required']);
    exit;
}

try {
    // Get TV show details
    $tvShow = $tmdb->tv->getDetails($id);
    
    // Get additional data
    $videos = $tmdb->tv->getVideos($id);
    $credits = $tmdb->tv->getCredits($id);
    $providers = $tmdb->tv->getProviders($id);
    $similar = $tmdb->tv->getSimilar($id);
    $recommendations = $tmdb->tv->getRecommendations($id);
    
    // Get season details for all seasons
    $seasonsWithEpisodes = [];
    if (isset($tvShow['seasons']) && is_array($tvShow['seasons'])) {
        foreach ($tvShow['seasons'] as $season) {
            if ($season['season_number'] >= 0) { // Skip special seasons with negative numbers
                try {
                    $seasonDetails = $tmdb->tv->getSeasonDetails($id, $season['season_number']);
                    $seasonsWithEpisodes[] = $seasonDetails;
                } catch (Exception $e) {
                    // If season details fail, just use basic info
                    $seasonsWithEpisodes[] = $season;
                }
            }
        }
    }
    
    // Combine the data
    $tvShow['videos'] = $videos;
    $tvShow['credits'] = $credits;
    $tvShow['watch_providers'] = $providers;
    $tvShow['similar'] = $similar;
    $tvShow['recommendations'] = $recommendations;
    $tvShow['seasons_with_episodes'] = $seasonsWithEpisodes;
    
    echo json_encode($tvShow);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch TV show details']);
}
?>