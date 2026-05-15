<?php
header('Content-Type: application/json');
require_once 'config.php';
require_once 'ai_handler.php';

// Start session for conversation history
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Initialize conversation history
if (!isset($_SESSION['chat_history'])) {
    $_SESSION['chat_history'] = [];
}

$apiKey = TMDB_API_KEY;

if (isset($_GET['query']) && !empty($_GET['query'])) {
    $query = trim($_GET['query']);

    // Use AI to process natural language query with conversation history
    $aiResult = processNaturalLanguageQuery($query, $_SESSION['chat_history']);
    error_log("Chat API - AI Result: " . json_encode($aiResult));

    // Add user query to conversation history
    $_SESSION['chat_history'][] = ['role' => 'user', 'message' => $query];
    // Keep only last 10 messages to avoid token limit
    if (count($_SESSION['chat_history']) > 10) {
        $_SESSION['chat_history'] = array_slice($_SESSION['chat_history'], -10);
    }

    $resultType = isset($aiResult['type']) ? $aiResult['type'] : 'search';
    $usedAI = isset($aiResult['usedAI']) ? $aiResult['usedAI'] : false;
    $explanation = isset($aiResult['explanation']) ? $aiResult['explanation'] : '';

    // If AI is just answering a question, return the answer directly
    if ($resultType === 'answer') {
        $answer = $aiResult['answer'];

        // Add AI response to conversation history
        $_SESSION['chat_history'][] = ['role' => 'assistant', 'message' => $answer];

        $message = "";
        if ($usedAI) {
            $message .= "<div style='color:#00d4ff;font-size:20px;margin-bottom:8px;'>🤖 AI Response</div>";
        }
        $message .= $answer;

        echo json_encode([
            'success' => true,
            'type' => 'answer',
            'message' => $message
        ]);
        exit;
    }

    // Otherwise, continue with search
    $recommendation = $aiResult['recommendation'];
    $isGenre = isset($aiResult['isGenre']) ? $aiResult['isGenre'] : false;

    error_log("Chat API - Type: $resultType, UsedAI: $usedAI, Recommendation: $recommendation, IsGenre: $isGenre");

    $genres = [
        "action" => 28,
        "comedy" => 35,
        "horror" => 27,
        "romance" => 10749,
        "sci-fi" => 878,
        "drama" => 18,
        "thriller" => 53,
        "fantasy" => 14
    ];

    // Handle genre-based queries
    if ($isGenre && array_key_exists(strtolower($recommendation), $genres)) {
        $genreId = $genres[strtolower($recommendation)];

        $url = "https://api.themoviedb.org/3/discover/movie?api_key=$apiKey&with_genres=$genreId&sort_by=popularity.desc&page=1";
        $response = file_get_contents($url);

        if ($response) {
            $data = json_decode($response, true);

            if (!empty($data["results"])) {
                $movies = $data["results"];
                $movie = $movies[array_rand($movies)];

                $id = $movie["id"];
                $title = $movie["title"];
                $year = substr($movie["release_date"], 0, 4);
                $rating = $movie["vote_average"];
                $poster = "https://image.tmdb.org/t/p/w500" . $movie["poster_path"];

                $responseMessage = "";
                if ($explanation) {
                    $responseMessage .= "<i>$explanation</i><br><br>";
                }
                $responseMessage .= "<div class='chat-result-item' data-type='movie' data-id='$id' style='cursor:pointer;'><b>I recommend:</b> $title ($year) ⭐ $rating<br><img src='$poster' alt='$title Poster' style='width:150px;border-radius:10px;margin-top:8px;'></div><br>";

                echo json_encode([
                    'success' => true,
                    'type' => 'genre',
                    'message' => $responseMessage
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => "Sorry, I couldn't find any " . strtolower($recommendation) . " movies."
                ]);
            }
        } else {
            echo json_encode([
                'success' => false,
                'message' => "Error: Couldn't connect to TMDb API."
            ]);
        }
    } else {
        // Handle search queries (movies, TV shows, actors) - search for the AI recommendation
        $searchUrl = "https://api.themoviedb.org/3/search/multi?api_key=$apiKey&query=" . urlencode($recommendation);
        $response = file_get_contents($searchUrl);

        if ($response) {
            $data = json_decode($response, true);
            error_log("Chat API - Search results count: " . count($data["results"]));

            if (!empty($data["results"])) {
                $results = array_slice($data["results"], 0, 1); // Get top 1 result only

                $message = "";
                // Show AI icon when AI was used
                if ($usedAI) {
                    $message .= "<div style='color:#00d4ff;font-size:20px;margin-bottom:8px;'>🤖 AI Recommendation</div>";
                }
                if ($explanation) {
                    $message .= "<i>💡 $explanation</i><br><br>";
                }
                $message .= "<b>Here's what I found:</b><br><br>";

                foreach ($results as $result) {
                    $resultMediaType = $result["media_type"];
                    $id = $result["id"];

                    if ($resultMediaType === "movie") {
                        $title = $result["title"];
                        $year = isset($result["release_date"]) ? substr($result["release_date"], 0, 4) : "N/A";
                        $rating = isset($result["vote_average"]) ? $result["vote_average"] : "N/A";
                        $poster = isset($result["poster_path"]) ? "https://image.tmdb.org/t/p/w92" . $result["poster_path"] : "";

                        $message .= "<div class='chat-result-item' data-type='movie' data-id='$id' style='cursor:pointer;padding:8px;border-radius:8px;transition:background 0.2s;' onmouseover=\"this.style.background='rgba(255,255,255,0.05)'\" onmouseout=\"this.style.background='transparent'\">";
                        $message .= "🎬 <b>$title</b> ($year) ⭐ $rating";
                        if ($poster) {
                            $message .= "<br><img src='$poster' alt='$title' style='width:80px;border-radius:5px;margin:5px 0;'>";
                        }
                        $message .= "</div><br>";
                    } elseif ($resultMediaType === "tv") {
                        $title = $result["name"];
                        $year = isset($result["first_air_date"]) ? substr($result["first_air_date"], 0, 4) : "N/A";
                        $rating = isset($result["vote_average"]) ? $result["vote_average"] : "N/A";
                        $poster = isset($result["poster_path"]) ? "https://image.tmdb.org/t/p/w92" . $result["poster_path"] : "";

                        $message .= "<div class='chat-result-item' data-type='tv' data-id='$id' style='cursor:pointer;padding:8px;border-radius:8px;transition:background 0.2s;' onmouseover=\"this.style.background='rgba(255,255,255,0.05)'\" onmouseout=\"this.style.background='transparent'\">";
                        $message .= "📺 <b>$title</b> ($year) ⭐ $rating";
                        if ($poster) {
                            $message .= "<br><img src='$poster' alt='$title' style='width:80px;border-radius:5px;margin:5px 0;'>";
                        }
                        $message .= "</div><br>";
                    } elseif ($resultMediaType === "person") {
                        $name = $result["name"];
                        $knownFor = isset($result["known_for_department"]) ? $result["known_for_department"] : "Acting";
                        $profile = isset($result["profile_path"]) ? "https://image.tmdb.org/t/p/w92" . $result["profile_path"] : "";

                        $message .= "<div class='chat-result-item' data-type='person' data-id='$id' style='cursor:pointer;padding:8px;border-radius:8px;transition:background 0.2s;' onmouseover=\"this.style.background='rgba(255,255,255,0.05)'\" onmouseout=\"this.style.background='transparent'\">";
                        $message .= "⭐ <b>$name</b> - $knownFor";
                        if ($profile) {
                            $message .= "<br><img src='$profile' alt='$name' style='width:80px;border-radius:50%;margin:5px 0;'>";
                        }
                        $message .= "</div><br>";
                    }
                }

                // Add search result to conversation history
                $firstResult = $results[0];
                $resultSummary = "";
                if ($firstResult["media_type"] === "movie") {
                    $resultSummary = "Found movie: " . $firstResult["title"];
                } elseif ($firstResult["media_type"] === "tv") {
                    $resultSummary = "Found TV show: " . $firstResult["name"];
                } elseif ($firstResult["media_type"] === "person") {
                    $resultSummary = "Found person: " . $firstResult["name"];
                }
                $_SESSION['chat_history'][] = ['role' => 'assistant', 'message' => $resultSummary];

                error_log("Chat API - Final message: " . $message);
                echo json_encode([
                    'success' => true,
                    'type' => 'search',
                    'message' => $message
                ]);
            } else {
                error_log("Chat API - No results found");
                echo json_encode([
                    'success' => false,
                    'message' => "Sorry, I couldn't find anything matching your request. Try being more specific or search for a movie, TV show, actor, or genre."
                ]);
            }
        } else {
            error_log("Chat API - Failed to connect to TMDb");
            echo json_encode([
                'success' => false,
                'message' => "Error: Couldn't connect to TMDb API."
            ]);
        }
    }
} else {
    echo json_encode([
        'success' => false,
        'message' => "Please type a movie name, TV show, actor, or genre to search!"
    ]);
}
