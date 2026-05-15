<?php
// AI Handler for natural language processing
// Using Google Gemini API to interpret user queries

require_once 'config.php';

// Start session for conversation history
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

function processNaturalLanguageQuery($userQuery, $conversationHistory = [])
{
    $geminiApiKey = GEMINI_API_KEY;

    if (empty($geminiApiKey)) {
        // Fallback: Basic keyword matching if no API key
        return fallbackQueryProcessor($userQuery);
    }

    $systemPrompt = "You are a helpful movie/TV assistant. You can either answer questions conversationally OR recommend content to search.

Return ONLY a JSON object:
{
    \"type\": \"answer\" or \"search\",
    \"recommendation\": \"movie/show name to search\" (only if type is search),
    \"answer\": \"your text response\" (only if type is answer),
    \"explanation\": \"brief context\"
}

Use type \"answer\" when user is:
- Asking a question about movies/TV
- Having a conversation
- Asking for clarification
- Asking \"what year\", \"who directed\", etc.

Use type \"search\" when user wants:
- A specific movie/show recommendation
- To find something to watch

Remember previous conversation context:

Examples:
User: \"I want something like Avatar but with a woman\"
Response: {\"type\":\"search\",\"recommendation\":\"Legend of Korra\",\"explanation\":\"Legend of Korra is the sequel with a female protagonist\"}

User: \"What year did it come out?\"
Response: {\"type\":\"answer\",\"answer\":\"Legend of Korra premiered in 2012 and ran until 2014.\",\"explanation\":\"Answering question about previous topic\"}

User: \"Who directed Inception?\"
Response: {\"type\":\"answer\",\"answer\":\"Inception was directed by Christopher Nolan in 2010.\",\"explanation\":\"General movie question\"}

User: \"Show me that movie\"
Response: {\"type\":\"search\",\"recommendation\":\"Inception\",\"explanation\":\"User wants to see the movie we discussed\"}";

    // Build conversation context
    $conversationContext = "";
    if (!empty($conversationHistory)) {
        $conversationContext = "\n\nPrevious conversation:\n";
        foreach ($conversationHistory as $msg) {
            $conversationContext .= $msg['role'] . ": " . $msg['message'] . "\n";
        }
    }

    $fullPrompt = $systemPrompt . $conversationContext . "\n\nUser query: " . $userQuery;

    // Gemini API endpoint
    $url = 'https://generativelanguage.googleapis.com/v1beta/models/' . GEMINI_MODEL . ':generateContent?key=' . $geminiApiKey;

    $requestData = [
        'contents' => [
            [
                'parts' => [
                    ['text' => $fullPrompt]
                ]
            ]
        ],
        'generationConfig' => [
            'temperature' => GEMINI_TEMPERATURE,
            'maxOutputTokens' => GEMINI_MAX_TOKENS,
        ]
    ];

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Content-Type: application/json'
    ]);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($requestData));

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($httpCode === 200 && $response) {
        $result = json_decode($response, true);
        if (isset($result['candidates'][0]['content']['parts'][0]['text'])) {
            $aiResponse = $result['candidates'][0]['content']['parts'][0]['text'];
            // Extract JSON from response
            $aiResponse = trim($aiResponse);
            // Remove markdown code blocks if present
            $aiResponse = preg_replace('/```json\s*/', '', $aiResponse);
            $aiResponse = preg_replace('/```\s*$/', '', $aiResponse);

            $parsed = json_decode($aiResponse, true);
            error_log("Parsed JSON: " . json_encode($parsed));

            if ($parsed && isset($parsed['type'])) {
                if ($parsed['type'] === 'answer') {
                    return [
                        'type' => 'answer',
                        'usedAI' => true,
                        'answer' => $parsed['answer'],
                        'explanation' => isset($parsed['explanation']) ? $parsed['explanation'] : ''
                    ];
                } else if ($parsed['type'] === 'search' && isset($parsed['recommendation'])) {
                    return [
                        'type' => 'search',
                        'usedAI' => true,
                        'recommendation' => $parsed['recommendation'],
                        'explanation' => isset($parsed['explanation']) ? $parsed['explanation'] : ''
                    ];
                }
            }
        }
    }

    // Fallback if AI fails
    return fallbackQueryProcessor($userQuery);
}

function fallbackQueryProcessor($query)
{
    $queryLower = strtolower($query);

    // Check for genre keywords
    $genres = ["action", "comedy", "horror", "romance", "sci-fi", "drama", "thriller", "fantasy"];
    foreach ($genres as $genre) {
        if (strpos($queryLower, $genre) !== false) {
            return [
                "type" => "search",
                "usedAI" => false,
                "recommendation" => $genre,
                "explanation" => "",
                "isGenre" => true
            ];
        }
    }

    // Check for "similar to" or "like" patterns
    if (preg_match('/similar to (.+)|like (.+)/i', $query, $matches)) {
        $searchTerm = trim($matches[1] ?: $matches[2]);
        return [
            "type" => "search",
            "usedAI" => false,
            "recommendation" => $searchTerm,
            "explanation" => ""
        ];
    }

    // Default: treat as search
    return [
        "type" => "search",
        "usedAI" => false,
        "recommendation" => $query,
        "explanation" => ""
    ];
}
