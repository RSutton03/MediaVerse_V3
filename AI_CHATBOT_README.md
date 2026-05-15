# MediaVerse AI Chat Bot Setup

## 🤖 Natural Language AI Integration

The chat bot now supports natural language processing using Google's Gemini API. This allows users to ask questions in plain English and get intelligent responses.

## Features

### With Gemini API (Recommended)
- Understands complex natural language queries
- "Show me a movie similar to Avatar the Last Airbender but with a female lead" → Returns Legend of Korra
- "I want something like Inception" → Searches for similar movies
- "Find action movies with robots" → Interprets and searches appropriately
- Provides context-aware explanations

### Without Gemini API (Fallback Mode)
- Basic keyword matching
- Direct genre searches (action, comedy, horror, etc.)
- Simple "similar to" and "like" pattern matching
- Standard movie/TV/actor searches

## Setup Instructions

### 1. Get Your Gemini API Key

1. Go to [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Sign up or log in to your Google account
3. Create a new API key
4. Copy the key (it starts with `AIza...`)

### 2. Add Your API Key

Open the file: `/mediaverse/api/config.php`

Find this line:
```php
define('GEMINI_API_KEY', '');
```

Replace it with your key:
```php
define('GEMINI_API_KEY', 'AIza-your-actual-api-key-here');
```

### 3. Test It Out!

Open your MediaVerse site and click the chat bubble in the bottom right. Try these examples:

- "I want a movie similar to Avatar the Last Airbender but with a female lead"
- "Show me horror movies"
- "Find something like Inception"
- "Movies with Tom Hanks"
- "I'm looking for a sci-fi show about time travel"

## Configuration Options

In `/mediaverse/api/config.php`, you can customize:

- **GEMINI_MODEL**: `'gemini-pro'` (Google's Gemini Pro model)
- **GEMINI_MAX_TOKENS**: Maximum response length (default: 150)
- **GEMINI_TEMPERATURE**: Creativity level 0.0-1.0 (default: 0.7)

## How It Works

1. User types a natural language query
2. Query is sent to Google Gemini API with specialized prompt
3. AI returns structured JSON with:
   - Action type (search/genre/similar)
   - Processed query (what to actually search for)
   - Media type (movie/tv/person/any)
   - Explanation (what the AI understood)
4. System searches TMDb with the processed query
5. Results are displayed in the chat with AI's explanation

## Fallback System

If no Gemini API key is provided, the system automatically uses a keyword-based fallback that handles:
- Direct genre names
- "similar to [title]" patterns
- "like [title]" patterns
- Standard searches

## Cost Considerations

- Google Gemini API has a generous free tier
- Free tier: 60 requests per minute
- Each chat query uses 1 request
- Essentially free for normal usage
- No credit card required for free tier

## Troubleshooting

**Chat shows "Sorry, something went wrong"**
- Check if your Gemini API key is valid
- Verify your API key is enabled in Google AI Studio
- Check browser console for error messages

**AI doesn't understand queries**
- System will fall back to basic keyword matching
- Try more specific queries
- Ensure API key is properly configured

**Results don't match expectations**
- The AI interprets queries but relies on TMDb search
- Not all movies/shows are in TMDb database
- Try different phrasing

## Examples of What You Can Ask

✅ **Natural Language Queries:**
- "I want a movie similar to X but with Y"
- "Show me something like X"
- "Find movies about [topic]"
- "I'm looking for [description]"
- "Recommend a [genre] movie"

✅ **Direct Searches:**
- "Tom Hanks"
- "Breaking Bad"
- "Inception"
- "action movies"

## Security Note

⚠️ **Never commit your API key to Git!**
- Add `/mediaverse/api/config.php` to your `.gitignore`
- Keep your API key private
- Regenerate if accidentally exposed

## Support

For issues or questions:
- Get API key: [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
- Review Gemini documentation: [ai.google.dev/docs](https://ai.google.dev/docs)
