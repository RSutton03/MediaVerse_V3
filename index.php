<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MediaVerse - Your Ultimate Entertainment Hub</title>
    <meta name="description" content="Discover your next favorite movie or TV show. Explore millions of titles and talented actors.">
    <meta name="theme-color" content="#00d4ff">

    <!-- Favicon -->
    <link rel="icon" type="image/svg+xml" href="assets/images/logo.svg">
    <link rel="alternate icon" type="image/svg+xml" href="assets/images/icon-192.svg">

    <!-- Apple Touch Icons -->
    <link rel="apple-touch-icon" href="assets/images/icon-192.svg">
    <link rel="apple-touch-icon" sizes="180x180" href="assets/images/icon-192.svg">
    <meta name="mobile-web-app-capable" content="yes">
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
    <meta name="apple-mobile-web-app-title" content="MediaVerse">

    <!-- PWA Manifest -->
    <link rel="manifest" href="manifest.json">

    <!-- Microsoft Tiles -->
    <meta name="msapplication-TileColor" content="#0a0a0f">
    <meta name="msapplication-TileImage" content="assets/images/icon-512.svg">

    <link rel="stylesheet" href="assets/css/style-new.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
    <script src="https://kit.fontawesome.com/1481fced47.js" crossorigin="anonymous"></script>
</head>

<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-FPP0JB1X65"></script>
<script>
    window.dataLayer = window.dataLayer || [];

    function gtag() {
        dataLayer.push(arguments);
    }
    gtag('js', new Date());

    gtag('config', 'G-FPP0JB1X65');
</script>

<body>
    <!-- Navigation -->
    <!-- Navigation -->
    <nav class="navbar">
        <div class="nav-container">
            <a href="#" onclick="showSection('home')" class="nav-brand">
                <i class="fas fa-film"></i>
                <span>MediaVerse</span>
            </a>

            <button class="mobile-menu-toggle" onclick="toggleMobileMenu()" aria-label="Toggle menu">
                <span></span>
                <span></span>
                <span></span>
            </button>

            <div class="nav-links" id="nav-links">
                <a href="#" onclick="showSection('home'); closeMobileMenu();" class="nav-link active">
                    <i class="fas fa-home"></i> Home
                </a>
                <a href="#" onclick="showSection('movies'); closeMobileMenu();" class="nav-link">
                    <i class="fas fa-video"></i> Movies
                </a>
                <a href="#" onclick="showSection('tv'); closeMobileMenu();" class="nav-link">
                    <i class="fas fa-tv"></i> TV Shows
                </a>
                <a href="#" onclick="showSection('actors'); closeMobileMenu();" class="nav-link">
                    <i class="fas fa-users"></i> Actors
                </a>

                <div class="nav-search">
                    <div class="search-container">
                        <input type="text" id="nav-search-input" placeholder="Search movies, TV shows, actors...">
                        <button class="search-btn" id="nav-search-btn">
                            <i class="fas fa-search"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </nav>

    <!-- Main Content -->
    <main class="main-content">
        <!-- Home Section -->
        <section id="home-section" class="section active">
            <!-- Hero Section -->
            <div class="hero">
                <div class="hero-content">
                    <h1 class="hero-title">Discover Your Next Favorite</h1>
                    <p class="hero-subtitle">Explore millions of movies, TV shows, and discover talented actors</p>
                    <div class="hero-search">
                        <div class="search-box">
                            <input type="text" id="hero-search" placeholder="Search for movies, TV shows, or actors...">
                            <button id="hero-search-btn">
                                <i class="fas fa-search"></i>
                            </button>
                        </div>
                    </div>
                </div>
                <div class="hero-bg"></div>
            </div>

            <!-- Featured Content -->
            <div class="container">
                <div class="content-section">
                    <div class="section-header-home">
                        <h2 class="section-title">Trending Now</h2>
                        <div class="home-pagination">
                            <button onclick="changeTrendingPage(-1)" id="trending-prev" disabled>
                                <i class="fas fa-chevron-left"></i>
                            </button>
                            <span id="trending-page-info">1 / 3</span>
                            <button onclick="changeTrendingPage(1)" id="trending-next">
                                <i class="fas fa-chevron-right"></i>
                            </button>
                        </div>
                    </div>
                    <div id="trending-movies" class="media-grid loading">
                        <div class="loading-spinner"></div>
                    </div>
                </div>

                <div class="content-section">
                    <div class="section-header-home">
                        <h2 class="section-title">Popular Movies</h2>
                        <div class="home-pagination">
                            <button onclick="changePopularPage(-1)" id="popular-prev" disabled>
                                <i class="fas fa-chevron-left"></i>
                            </button>
                            <span id="popular-page-info">1 / 3</span>
                            <button onclick="changePopularPage(1)" id="popular-next">
                                <i class="fas fa-chevron-right"></i>
                            </button>
                        </div>
                    </div>
                    <div id="popular-movies" class="media-grid loading">
                        <div class="loading-spinner"></div>
                    </div>
                </div>

                <div class="content-section">
                    <div class="section-header-home">
                        <h2 class="section-title">Top Rated TV Shows</h2>
                        <div class="home-pagination">
                            <button onclick="changeTopTVPage(-1)" id="top-tv-prev" disabled>
                                <i class="fas fa-chevron-left"></i>
                            </button>
                            <span id="top-tv-page-info">1 / 3</span>
                            <button onclick="changeTopTVPage(1)" id="top-tv-next">
                                <i class="fas fa-chevron-right"></i>
                            </button>
                        </div>
                    </div>
                    <div id="top-tv" class="media-grid loading">
                        <div class="loading-spinner"></div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Movies Section -->
        <section id="movies-section" class="section">
            <div class="container">
                <div class="section-header">
                    <h1 class="page-title">Movies</h1>
                    <div class="filter-controls">
                        <select id="movie-filter" onchange="resetAndLoadMovies()">
                            <option value="popular">Popular</option>
                            <option value="top_rated">Top Rated</option>
                            <option value="now_playing">Now Playing</option>
                            <option value="upcoming">Upcoming</option>
                        </select>
                    </div>
                </div>
                <div id="movies-grid" class="media-grid">
                    <div class="loading-spinner"></div>
                </div>
                <div class="pagination">
                    <button id="movies-prev" onclick="changeMoviePage(-1)" disabled>
                        <i class="fas fa-chevron-left"></i> Previous
                    </button>
                    <span id="movies-page-info">Page 1</span>
                    <button id="movies-next" onclick="changeMoviePage(1)">
                        Next <i class="fas fa-chevron-right"></i>
                    </button>
                </div>

                <!-- Additional Movie Sections -->
                <div class="content-section" style="margin-top: 60px;">
                    <h2 class="section-title"><i class="fas fa-fire"></i> Trending This Week</h2>
                    <div id="trending-movies-section" class="media-grid">
                        <div class="loading-spinner"></div>
                    </div>
                </div>

                <div class="content-section" style="margin-top: 60px;">
                    <h2 class="section-title"><i class="fas fa-star"></i> Top Rated of All Time</h2>
                    <div id="top-rated-movies-section" class="media-grid">
                        <div class="loading-spinner"></div>
                    </div>
                </div>

                <div class="content-section" style="margin-top: 60px;">
                    <h2 class="section-title"><i class="fas fa-calendar-alt"></i> Coming Soon</h2>
                    <div id="upcoming-movies-section" class="media-grid">
                        <div class="loading-spinner"></div>
                    </div>
                </div>
            </div>
        </section>

        <!-- TV Shows Section -->
        <section id="tv-section" class="section">
            <div class="container">
                <div class="section-header">
                    <h1 class="page-title">TV Shows</h1>
                    <div class="filter-controls">
                        <select id="tv-filter" onchange="resetAndLoadTV()">
                            <option value="popular">Popular</option>
                            <option value="top_rated">Top Rated</option>
                            <option value="on_the_air">On The Air</option>
                            <option value="airing_today">Airing Today</option>
                        </select>
                    </div>
                </div>
                <div id="tv-grid" class="media-grid">
                    <div class="loading-spinner"></div>
                </div>
                <div class="pagination">
                    <button id="tv-prev" onclick="changeTVPage(-1)" disabled>
                        <i class="fas fa-chevron-left"></i> Previous
                    </button>
                    <span id="tv-page-info">Page 1</span>
                    <button id="tv-next" onclick="changeTVPage(1)">
                        Next <i class="fas fa-chevron-right"></i>
                    </button>
                </div>

                <!-- Additional TV Sections -->
                <div class="content-section" style="margin-top: 60px;">
                    <h2 class="section-title"><i class="fas fa-fire"></i> Trending This Week</h2>
                    <div id="trending-tv-section" class="media-grid">
                        <div class="loading-spinner"></div>
                    </div>
                </div>

                <div class="content-section" style="margin-top: 60px;">
                    <h2 class="section-title"><i class="fas fa-star"></i> Top Rated Series</h2>
                    <div id="top-rated-tv-section" class="media-grid">
                        <div class="loading-spinner"></div>
                    </div>
                </div>

                <div class="content-section" style="margin-top: 60px;">
                    <h2 class="section-title"><i class="fas fa-broadcast-tower"></i> Currently Airing</h2>
                    <div id="airing-tv-section" class="media-grid">
                        <div class="loading-spinner"></div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Actors Section -->
        <section id="actors-section" class="section">
            <div class="container">
                <div class="section-header">
                    <h1 class="page-title">Popular Actors</h1>
                </div>
                <div id="actors-grid" class="actors-grid">
                    <div class="loading-spinner"></div>
                </div>
                <div class="pagination">
                    <button id="actors-prev" onclick="changeActorPage(-1)" disabled>
                        <i class="fas fa-chevron-left"></i> Previous
                    </button>
                    <span id="actors-page-info">Page 1</span>
                    <button id="actors-next" onclick="changeActorPage(1)">
                        Next <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </div>
        </section>

        <!-- Search feature removed per request -->
    </main>

    <!-- Movie/TV Detail Modal -->
    <div id="detail-page" class="detail-modal">
        <div class="detail-container">
            <button class="detail-close" onclick="closeDetailPage()">
                <i class="fas fa-times"></i>
            </button>
            <div id="detail-content" class="detail-content">
                <div class="loading-spinner"></div>
            </div>
        </div>
    </div>

    <!-- Footer -->
    <footer id="footer">
        <div id="footer-top">
            <ul id="footer-nav">
                <li><a href="#" onclick="showSection('home')"><i class="fas fa-home"></i> Home</a></li>
                <li><a href="#" onclick="showSection('movies')"><i class="fas fa-film"></i> Movies</a></li>
                <li><a href="#" onclick="showSection('tv')"><i class="fas fa-tv"></i> TV Shows</a></li>
                <li><a href="#" onclick="showSection('actors')"><i class="fas fa-users"></i> Actors</a></li>
            </ul>

            <div id="footer-social">
                <a href="https://www.instagram.com/sutton_8_19_18/" target="_blank" class="footer-icon" title="Instagram">
                    <i class="fa-brands fa-instagram"></i>
                </a>
                <a href="https://www.facebook.com/profile.php?id=100008175139229" target="_blank" class="footer-icon" title="Facebook">
                    <i class="fa-brands fa-facebook"></i>
                </a>
                <a href="https://www.snapchat.com/add/robert_sutton8" target="_blank" class="footer-icon" title="Snapchat">
                    <i class="fa-brands fa-snapchat"></i>
                </a>
                <a href="https://x.com/4gn5dnqt8y" target="_blank" class="footer-icon" title="Twitter/X">
                    <i class="fa-brands fa-x-twitter"></i>
                </a>
                <a href="mailto:03Rsutton@gmail.com" target="_blank" class="footer-icon" title="Email">
                    <i class="fa-solid fa-envelope"></i>
                </a>
            </div>
        </div>

        <div id="footer-bottom">
            <p>&copy; Media Verse &#9679; Made by Robert Sutton &#9679; Film Data from TMDb</p>
            <p>03Rsutton@gmail.com &#9679; R.Sutton16@quincy.edu</p>
        </div>
    </footer>

    <!-- Chat Widget -->
    <div class="chat-widget">
        <div class="chat-bubble" id="chatBubble" onclick="toggleChat()">
            <i class="fas fa-comments"></i>
        </div>
        <div class="chat-container" id="chatContainer">
            <div class="chat-header">
                <div class="chat-header-content">
                    <i class="fas fa-robot"></i>
                    <span>Movie Recommender</span>
                </div>
                <button class="chat-close" onclick="toggleChat()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="chat-messages" id="chatMessages">
                <div class="chat-message bot-message">
                    <div class="message-content">
                        Hi! I'm your AI movie assistant. You can ask me anything in natural language! Try:<br>
                        • "Show me a movie similar to Avatar the Last Airbender but with a female lead"<br>
                        • "I want action movies"<br>
                        • "Find something like Inception"<br>
                        • Or just search: "Tom Hanks" or "Breaking Bad"
                    </div>
                </div>
            </div>
            <div class="chat-input-container">
                <input type="text" class="chat-input" id="chatInput" placeholder="Ask me anything about movies and shows...">
                <button class="chat-send" onclick="sendMessage()">
                    <i class="fas fa-paper-plane"></i>
                </button>
            </div>
        </div>
    </div>

    <script src="assets/js/app.js"></script>
</body>

</html>