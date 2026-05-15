<?php
// Configuration file for MediaVerse Chat Bot

// Google Gemini API Key for AI-powered natural language processing
define('GEMINI_API_KEY', 'AIzaSyD0EgC6qGwiwxUwjuD3K60lXgNqhxVfKH8');

// If no Gemini key is provided, the system will use a fallback keyword-based processor
// The fallback can handle basic queries but won't understand complex natural language

// TMDb API Key (already configured)
define('TMDB_API_KEY', 'c862d090c5ee1a75ec91cc03da4627a4');

// Gemini Settings
define('GEMINI_MODEL', 'gemini-2.5-flash'); // Google's Gemini Flash model (FREE tier)
define('GEMINI_MAX_TOKENS', 8192); // Max tokens for comprehensive responses
define('GEMINI_TEMPERATURE', 0.5);
