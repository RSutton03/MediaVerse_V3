// Global variables
let currentSection = 'home';
let currentPage = {
    movies: 1,
    tv: 1,
    actors: 1
};
let currentHomePage = {
    trending: 1,
    popular: 1,
    topTV: 1
};
let isLoading = false;
let hasMorePages = {
    movies: true,
    tv: true,
    actors: true
};

// Mobile menu functions
function toggleMobileMenu() {
    const navLinks = document.getElementById('nav-links');
    const toggle = document.querySelector('.mobile-menu-toggle');
    navLinks.classList.toggle('active');
    toggle.classList.toggle('active');
}

function closeMobileMenu() {
    const navLinks = document.getElementById('nav-links');
    const toggle = document.querySelector('.mobile-menu-toggle');
    navLinks.classList.remove('active');
    toggle.classList.remove('active');
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function () {
    loadHomePage();

    // Register service worker for PWA
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('sw.js')
            .then(registration => console.log('ServiceWorker registered'))
            .catch(err => console.log('ServiceWorker registration failed:', err));
    }

    // Add modal close functionality
    const modal = document.getElementById('detail-page');
    modal.addEventListener('click', function (e) {
        // Close modal if clicking on the backdrop (not the content)
        if (e.target === modal) {
            closeDetailPage();
        }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeDetailPage();
        }
    });

    // Close mobile menu when clicking outside
    document.addEventListener('click', function (e) {
        const navLinks = document.getElementById('nav-links');
        const toggle = document.querySelector('.mobile-menu-toggle');
        const navbar = document.querySelector('.navbar');

        if (navLinks.classList.contains('active') &&
            !navbar.contains(e.target)) {
            closeMobileMenu();
        }
    });

    // Wire up search functionality
    const navBtn = document.getElementById('nav-search-btn');
    const navInput = document.getElementById('nav-search-input');
    const heroBtn = document.getElementById('hero-search-btn');
    const heroInput = document.getElementById('hero-search');

    if (navBtn && navInput) {
        navBtn.addEventListener('click', () => {
            performSearch(navInput.value.trim());
            closeMobileMenu();
        });
        navInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                performSearch(navInput.value.trim());
                closeMobileMenu();
            }
        });
    }

    if (heroBtn && heroInput) {
        heroBtn.addEventListener('click', () => performSearch(heroInput.value.trim()));
        heroInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') performSearch(heroInput.value.trim());
        });
        // Add search recommendations
        heroInput.addEventListener('input', (e) => {
            const query = e.target.value.trim();
            if (query.length >= 2) {
                showSearchRecommendations(heroInput, query);
            } else {
                hideSearchRecommendations();
            }
        });
        heroInput.addEventListener('blur', () => {
            setTimeout(() => hideSearchRecommendations(), 200);
        });
    }

    // Infinite scroll for mobile
    if (window.innerWidth <= 768) {
        window.addEventListener('scroll', handleInfiniteScroll);
    }

    // Re-attach on resize
    window.addEventListener('resize', () => {
        if (window.innerWidth <= 768) {
            window.addEventListener('scroll', handleInfiniteScroll);
        } else {
            window.removeEventListener('scroll', handleInfiniteScroll);
        }
    });
});

// Navigation functions
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    // Remove active class from all nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });

    // Show selected section
    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
        targetSection.classList.add('active');
    } else {
        console.error(`Section not found: ${sectionName}-section`);
        return;
    }

    // Add active class to corresponding nav link
    const navLink = document.querySelector(`[onclick="showSection('${sectionName}')"]`);
    if (navLink) {
        navLink.classList.add('active');
    }

    currentSection = sectionName;

    // Reset page counters and flags
    if (sectionName === 'movies') {
        currentPage.movies = 1;
        hasMorePages.movies = true;
        loadMoviesExtraSections();
    } else if (sectionName === 'tv') {
        currentPage.tv = 1;
        hasMorePages.tv = true;
        loadTVExtraSections();
    } else if (sectionName === 'actors') {
        currentPage.actors = 1;
        hasMorePages.actors = true;
    }

    // Load section content
    switch (sectionName) {
        case 'home':
            loadHomePage();
            break;
        case 'movies':
            loadMovies();
            break;
        case 'tv':
            loadTVShows();
            break;
        case 'actors':
            loadActors();
            break;
        case 'search':
            // Search section is static
            break;
    }
}

// Infinite scroll handler
function handleInfiniteScroll() {
    // Only work on mobile
    if (window.innerWidth > 768 || isLoading) return;

    const scrollPosition = window.innerHeight + window.scrollY;
    const pageHeight = document.documentElement.scrollHeight;

    // Load more when 200px from bottom
    if (scrollPosition >= pageHeight - 200) {
        if (currentSection === 'movies' && hasMorePages.movies) {
            currentPage.movies++;
            loadMovies(true);
        } else if (currentSection === 'tv' && hasMorePages.tv) {
            currentPage.tv++;
            loadTVShows(true);
        } else if (currentSection === 'actors' && hasMorePages.actors) {
            currentPage.actors++;
            loadActors(true);
        }
    }
}

// Home page functions
async function loadHomePage() {
    try {
        // Load trending movies
        loadTrendingMovies();
        loadPopularMovies();
        loadTopTV();
    } catch (error) {
        console.error('Error loading home page:', error);
    }
}

async function loadTrendingMovies() {
    const page = currentHomePage.trending;
    try {
        const response = await fetch(`api/get_movies.php?type=now_playing&page=${page}`);
        const data = await response.json();
        renderMediaGrid(data.results.slice(0, 6), 'trending-movies');
        updateHomePageInfo('trending', page, data.total_pages);
    } catch (error) {
        console.error('Error loading trending movies:', error);
        document.getElementById('trending-movies').innerHTML = '<p class="error">Failed to load trending movies</p>';
    }
}

async function loadPopularMovies() {
    const page = currentHomePage.popular;
    try {
        const response = await fetch(`api/get_movies.php?type=popular&page=${page}`);
        const data = await response.json();
        renderMediaGrid(data.results.slice(0, 6), 'popular-movies');
        updateHomePageInfo('popular', page, data.total_pages);
    } catch (error) {
        console.error('Error loading popular movies:', error);
        document.getElementById('popular-movies').innerHTML = '<p class="error">Failed to load popular movies</p>';
    }
}

async function loadTopTV() {
    const page = currentHomePage.topTV;
    try {
        const response = await fetch(`api/get_tv.php?type=top_rated&page=${page}`);
        const data = await response.json();
        renderMediaGrid(data.results.slice(0, 6), 'top-tv', 'tv');
        updateHomePageInfo('topTV', page, data.total_pages);
    } catch (error) {
        console.error('Error loading top TV shows:', error);
        document.getElementById('top-tv').innerHTML = '<p class="error">Failed to load TV shows</p>';
    }
}

// Home page pagination functions
function changeTrendingPage(direction) {
    const newPage = currentHomePage.trending + direction;
    if (newPage >= 1) {
        currentHomePage.trending = newPage;
        loadTrendingMovies();
    }
}

function changePopularPage(direction) {
    const newPage = currentHomePage.popular + direction;
    if (newPage >= 1) {
        currentHomePage.popular = newPage;
        loadPopularMovies();
    }
}

function changeTopTVPage(direction) {
    const newPage = currentHomePage.topTV + direction;
    if (newPage >= 1) {
        currentHomePage.topTV = newPage;
        loadTopTV();
    }
}

function updateHomePageInfo(section, page, totalPages) {
    let pageInfoId, prevBtnId, nextBtnId;

    if (section === 'trending') {
        pageInfoId = 'trending-page-info';
        prevBtnId = 'trending-prev';
        nextBtnId = 'trending-next';
    } else if (section === 'popular') {
        pageInfoId = 'popular-page-info';
        prevBtnId = 'popular-prev';
        nextBtnId = 'popular-next';
    } else if (section === 'topTV') {
        pageInfoId = 'top-tv-page-info';
        prevBtnId = 'top-tv-prev';
        nextBtnId = 'top-tv-next';
    }

    const pageInfo = document.getElementById(pageInfoId);
    const prevBtn = document.getElementById(prevBtnId);
    const nextBtn = document.getElementById(nextBtnId);

    if (pageInfo) {
        pageInfo.textContent = `${page} / ${totalPages}`;
    }

    if (prevBtn) {
        prevBtn.disabled = page <= 1;
    }

    if (nextBtn) {
        nextBtn.disabled = page >= totalPages;
    }
}

// Movies section functions
async function loadMovies(append = false) {
    if (isLoading) return;
    isLoading = true;

    const filter = document.getElementById('movie-filter').value;
    const page = currentPage.movies;
    const container = document.getElementById('movies-grid');

    if (!append) {
        container.innerHTML = '<div class="loading-spinner"></div>';
    } else {
        // Add loading indicator at the end
        const loader = document.createElement('div');
        loader.className = 'loading-spinner-small';
        loader.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        container.appendChild(loader);
    }

    try {
        const response = await fetch(`api/get_movies.php?type=${filter}&page=${page}`);
        const data = await response.json();

        hasMorePages.movies = page < data.total_pages;

        if (append) {
            // Remove loading indicator
            const loader = container.querySelector('.loading-spinner-small');
            if (loader) loader.remove();

            // Append new items
            const newItems = data.results.map(item => createMediaCard(item, 'movie')).join('');
            container.insertAdjacentHTML('beforeend', newItems);
        } else {
            renderMediaGrid(data.results, 'movies-grid');
        }

        updatePagination('movies', page, data.total_pages);
    } catch (error) {
        console.error('Error loading movies:', error);
        if (!append) {
            container.innerHTML = '<p class="error">Failed to load movies</p>';
        }
        hasMorePages.movies = false;
    } finally {
        isLoading = false;
    }
}

function changeMoviePage(direction) {
    const newPage = currentPage.movies + direction;
    if (newPage >= 1) {
        currentPage.movies = newPage;
        loadMovies();
    }
}

function resetAndLoadMovies() {
    currentPage.movies = 1;
    hasMorePages.movies = true;
    loadMovies();
}

// Load extra movie sections
async function loadMoviesExtraSections() {
    // Trending Movies
    try {
        const response = await fetch('api/get_movies.php?type=now_playing&page=1');
        const data = await response.json();
        renderMediaGrid(data.results.slice(0, 12), 'trending-movies-section');
    } catch (error) {
        console.error('Error loading trending movies:', error);
    }

    // Top Rated Movies
    try {
        const response = await fetch('api/get_movies.php?type=top_rated&page=1');
        const data = await response.json();
        renderMediaGrid(data.results.slice(0, 12), 'top-rated-movies-section');
    } catch (error) {
        console.error('Error loading top rated movies:', error);
    }

    // Upcoming Movies
    try {
        const response = await fetch('api/get_movies.php?type=upcoming&page=1');
        const data = await response.json();
        renderMediaGrid(data.results.slice(0, 12), 'upcoming-movies-section');
    } catch (error) {
        console.error('Error loading upcoming movies:', error);
    }
}

// TV Shows section functions
async function loadTVShows(append = false) {
    if (isLoading) return;
    isLoading = true;

    const filter = document.getElementById('tv-filter').value;
    const page = currentPage.tv;
    const container = document.getElementById('tv-grid');

    if (!append) {
        container.innerHTML = '<div class="loading-spinner"></div>';
    } else {
        const loader = document.createElement('div');
        loader.className = 'loading-spinner-small';
        loader.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        container.appendChild(loader);
    }

    try {
        const response = await fetch(`api/get_tv.php?type=${filter}&page=${page}`);
        const data = await response.json();

        hasMorePages.tv = page < data.total_pages;

        if (append) {
            const loader = container.querySelector('.loading-spinner-small');
            if (loader) loader.remove();

            const newItems = data.results.map(item => createMediaCard(item, 'tv')).join('');
            container.insertAdjacentHTML('beforeend', newItems);
        } else {
            renderMediaGrid(data.results, 'tv-grid', 'tv');
        }

        updatePagination('tv', page, data.total_pages);
    } catch (error) {
        console.error('Error loading TV shows:', error);
        if (!append) {
            container.innerHTML = '<p class="error">Failed to load TV shows</p>';
        }
        hasMorePages.tv = false;
    } finally {
        isLoading = false;
    }
}

function changeTVPage(direction) {
    const newPage = currentPage.tv + direction;
    if (newPage >= 1) {
        currentPage.tv = newPage;
        loadTVShows();
    }
}

function resetAndLoadTV() {
    currentPage.tv = 1;
    hasMorePages.tv = true;
    loadTVShows();
}

// Load extra TV sections
async function loadTVExtraSections() {
    // Trending TV
    try {
        const response = await fetch('api/get_tv.php?type=popular&page=1');
        const data = await response.json();
        renderMediaGrid(data.results.slice(0, 12), 'trending-tv-section', 'tv');
    } catch (error) {
        console.error('Error loading trending TV:', error);
    }

    // Top Rated TV
    try {
        const response = await fetch('api/get_tv.php?type=top_rated&page=1');
        const data = await response.json();
        renderMediaGrid(data.results.slice(0, 12), 'top-rated-tv-section', 'tv');
    } catch (error) {
        console.error('Error loading top rated TV:', error);
    }

    // Airing TV
    try {
        const response = await fetch('api/get_tv.php?type=on_the_air&page=1');
        const data = await response.json();
        renderMediaGrid(data.results.slice(0, 12), 'airing-tv-section', 'tv');
    } catch (error) {
        console.error('Error loading airing TV:', error);
    }
}

// Actors section functions
async function loadActors(append = false) {
    if (isLoading) return;
    isLoading = true;

    const page = currentPage.actors;
    const container = document.getElementById('actors-grid');

    if (!append) {
        container.innerHTML = '<div class="loading-spinner"></div>';
    } else {
        const loader = document.createElement('div');
        loader.className = 'loading-spinner-small';
        loader.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        container.appendChild(loader);
    }

    try {
        const response = await fetch(`api/get_actors.php?page=${page}`);
        const data = await response.json();

        hasMorePages.actors = page < data.total_pages;

        if (append) {
            const loader = container.querySelector('.loading-spinner-small');
            if (loader) loader.remove();

            const newItems = data.results.map(actor => createActorCard(actor)).join('');
            container.insertAdjacentHTML('beforeend', newItems);
        } else {
            renderActorsGrid(data.results, 'actors-grid');
        }

        updatePagination('actors', page, data.total_pages);
    } catch (error) {
        console.error('Error loading actors:', error);
        if (!append) {
            container.innerHTML = '<p class="error">Failed to load actors</p>';
        }
        hasMorePages.actors = false;
    } finally {
        isLoading = false;
    }
}

function changeActorPage(direction) {
    const newPage = currentPage.actors + direction;
    if (newPage >= 1) {
        currentPage.actors = newPage;
        loadActors();
    }
}

// Search functions
async function performSearch(query) {
    if (!query) return;

    // Show movies section
    showSection('movies');

    const resultsContainerId = 'simple-search-results';

    // Hide the regular movies grid
    const moviesGrid = document.getElementById('movies-grid');
    const moviesPagination = document.querySelector('#movies-section .pagination');
    if (moviesGrid) moviesGrid.style.display = 'none';
    if (moviesPagination) moviesPagination.style.display = 'none';

    // Create or get results container
    let resultsContainer = document.getElementById(resultsContainerId);
    if (!resultsContainer) {
        resultsContainer = document.createElement('div');
        resultsContainer.id = resultsContainerId;
        const container = document.querySelector('#movies-section .container');
        if (container) {
            // Insert after the section header
            const sectionHeader = container.querySelector('.section-header');
            if (sectionHeader) {
                sectionHeader.after(resultsContainer);
            } else {
                container.insertBefore(resultsContainer, container.firstChild);
            }
        }
    }

    // Add persistent search bar at the top
    resultsContainer.innerHTML = `
        <div class="search-bar-persistent">
            <div class="search-box">
                <input type="text" id="persistent-search" placeholder="Search for movies, TV shows, or actors..." value="${query}">
                <button id="persistent-search-btn">
                    <i class="fas fa-search"></i>
                </button>
            </div>
        </div>
        <div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Searching...</div>
    `;

    // Wire up the persistent search button
    setTimeout(() => {
        const persistentSearchBtn = document.getElementById('persistent-search-btn');
        const persistentSearchInput = document.getElementById('persistent-search');
        if (persistentSearchBtn) {
            persistentSearchBtn.addEventListener('click', () => {
                const searchQuery = persistentSearchInput.value.trim();
                if (searchQuery) performSearch(searchQuery);
            });
        }
        if (persistentSearchInput) {
            persistentSearchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const searchQuery = persistentSearchInput.value.trim();
                    if (searchQuery) performSearch(searchQuery);
                }
            });
        }
    }, 100);

    try {
        const response = await fetch(`api/search.php?query=${encodeURIComponent(query)}`);
        const data = await response.json();

        // Build results HTML
        let html = '';

        if (data.movie_results && data.movie_results.length > 0) {
            html += `
                <div class="search-section">
                    <h3><i class="fas fa-film"></i> Movies</h3>
                    <div class="media-grid">
                        ${data.movie_results.slice(0, 12).map(item => createMediaCard(item, 'movie')).join('')}
                    </div>
                </div>
            `;
        }

        if (data.tv_results && data.tv_results.length > 0) {
            html += `
                <div class="search-section">
                    <h3><i class="fas fa-tv"></i> TV Shows</h3>
                    <div class="media-grid">
                        ${data.tv_results.slice(0, 12).map(item => createMediaCard(item, 'tv')).join('')}
                    </div>
                </div>
            `;
        }

        if (data.person_results && data.person_results.length > 0) {
            html += `
                <div class="search-section">
                    <h3><i class="fas fa-users"></i> Actors</h3>
                    <div class="actors-grid">
                        ${data.person_results.slice(0, 12).map(actor => createActorCard(actor)).join('')}
                    </div>
                </div>
            `;
        }

        if (!html) {
            html = '<p class="text-center">No results found</p>';
        }

        // Preserve the search bar and update results
        const searchBarHTML = `
            <div class="search-bar-persistent">
                <div class="search-box">
                    <input type="text" id="persistent-search" placeholder="Search for movies, TV shows, or actors..." value="${query}">
                    <button id="persistent-search-btn">
                        <i class="fas fa-search"></i>
                    </button>
                </div>
            </div>
        `;
        resultsContainer.innerHTML = searchBarHTML + html;

        // Wire up the persistent search button
        const persistentSearchBtn = document.getElementById('persistent-search-btn');
        const persistentSearchInput = document.getElementById('persistent-search');
        if (persistentSearchBtn) {
            persistentSearchBtn.addEventListener('click', () => {
                const searchQuery = persistentSearchInput.value.trim();
                if (searchQuery) performSearch(searchQuery);
            });
        }
        if (persistentSearchInput) {
            persistentSearchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const searchQuery = persistentSearchInput.value.trim();
                    if (searchQuery) performSearch(searchQuery);
                }
            });
        }
    } catch (error) {
        console.error('Search failed:', error);
        // Preserve search bar even on error
        const searchBarHTML = `
            <div class="search-bar-persistent">
                <div class="search-box">
                    <input type="text" id="persistent-search" placeholder="Search for movies, TV shows, or actors..." value="${query}">
                    <button id="persistent-search-btn">
                        <i class="fas fa-search"></i>
                    </button>
                </div>
            </div>
        `;
        resultsContainer.innerHTML = searchBarHTML + '<p class="error">Search failed. Please try again.</p>';
    }
}

// Search recommendations
let recommendationTimeout;
async function showSearchRecommendations(inputElement, query) {
    clearTimeout(recommendationTimeout);

    recommendationTimeout = setTimeout(async () => {
        try {
            const response = await fetch(`api/search.php?query=${encodeURIComponent(query)}`);
            const data = await response.json();

            // Combine and limit results
            const recommendations = [];
            if (data.movie_results) {
                recommendations.push(...data.movie_results.slice(0, 3).map(item => ({ ...item, type: 'movie' })));
            }
            if (data.tv_results) {
                recommendations.push(...data.tv_results.slice(0, 3).map(item => ({ ...item, type: 'tv' })));
            }
            if (data.person_results) {
                recommendations.push(...data.person_results.slice(0, 2).map(item => ({ ...item, type: 'person' })));
            }

            if (recommendations.length > 0) {
                displayRecommendations(inputElement, recommendations.slice(0, 8));
            } else {
                hideSearchRecommendations();
            }
        } catch (error) {
            console.error('Failed to fetch recommendations:', error);
        }
    }, 300); // Debounce for 300ms
}

function displayRecommendations(inputElement, recommendations) {
    // Remove existing recommendations
    hideSearchRecommendations();

    const dropdown = document.createElement('div');
    dropdown.className = 'search-recommendations';
    dropdown.id = 'search-recommendations-dropdown';

    recommendations.forEach(item => {
        const title = item.title || item.name;
        const year = item.release_date ? new Date(item.release_date).getFullYear() :
            item.first_air_date ? new Date(item.first_air_date).getFullYear() : '';
        const posterPath = item.poster_path || item.profile_path ?
            `https://image.tmdb.org/t/p/w92${item.poster_path || item.profile_path}` :
            'assets/images/no-image.svg';

        const typeIcon = item.type === 'movie' ? 'fa-film' :
            item.type === 'tv' ? 'fa-tv' : 'fa-user';
        const typeLabel = item.type === 'movie' ? 'Movie' :
            item.type === 'tv' ? 'TV Show' : 'Actor';

        const recItem = document.createElement('div');
        recItem.className = 'recommendation-item';
        recItem.innerHTML = `
            <img src="${posterPath}" alt="${title}" class="recommendation-poster">
            <div class="recommendation-info">
                <div class="recommendation-title">${title}</div>
                <div class="recommendation-meta">
                    <i class="fas ${typeIcon}"></i> ${typeLabel}
                    ${year ? `• ${year}` : ''}
                </div>
            </div>
        `;

        recItem.addEventListener('click', () => {
            if (item.type === 'person') {
                showActorDetails(item.id);
            } else {
                showDetails(item.id, item.type);
            }
            hideSearchRecommendations();
        });

        dropdown.appendChild(recItem);
    });

    // Position dropdown below input - attach to hero-search container instead of search-box
    const heroSearch = inputElement.closest('.hero-search');
    if (heroSearch) {
        heroSearch.appendChild(dropdown);
    }
}

function hideSearchRecommendations() {
    const dropdown = document.getElementById('search-recommendations-dropdown');
    if (dropdown) {
        dropdown.remove();
    }
}

// Rendering functions
function renderMediaGrid(items, containerId, type = 'movie') {
    const container = document.getElementById(containerId);

    if (!items || items.length === 0) {
        container.innerHTML = '<p class="text-center">No results found</p>';
        return;
    }

    const html = items.map(item => createMediaCard(item, type)).join('');
    container.innerHTML = html;
}

function createMediaCard(item, type = 'movie') {
    const title = item.title || item.name;
    const releaseDate = item.release_date || item.first_air_date || '';
    const year = releaseDate ? new Date(releaseDate).getFullYear() : '';
    const rating = item.vote_average ? item.vote_average.toFixed(1) : 'N/A';
    const posterPath = item.poster_path ?
        `https://image.tmdb.org/t/p/w500${item.poster_path}` :
        'assets/images/no-image.svg';

    return `
        <div class="media-card" onclick="showDetails(${item.id}, '${type}')">
            <div class="media-poster">
                <img src="${posterPath}" alt="${title}" loading="lazy">
            </div>
            <div class="media-info">
                <h3 class="media-title">${title}</h3>
                <div class="media-meta">
                    <div class="media-rating">
                        <i class="fas fa-star"></i>
                        <span>${rating}</span>
                    </div>
                    <div class="media-year">${year}</div>
                </div>
            </div>
        </div>
    `;
}

function renderActorsGrid(actors, containerId) {
    const container = document.getElementById(containerId);

    if (!actors || actors.length === 0) {
        container.innerHTML = '<p class="text-center">No actors found</p>';
        return;
    }

    const html = actors.map(actor => createActorCard(actor)).join('');
    container.innerHTML = html;
}

function createActorCard(actor) {
    const profilePath = actor.profile_path ?
        `https://image.tmdb.org/t/p/w500${actor.profile_path}` :
        'assets/images/no-image.svg';

    const knownFor = actor.known_for ?
        actor.known_for.slice(0, 2).map(item => item.title || item.name).join(', ') :
        '';

    return `
        <div class="actor-card" onclick="showActorDetails(${actor.id})">
            <div class="actor-avatar">
                <img src="${profilePath}" alt="${actor.name}" loading="lazy">
            </div>
            <div class="actor-info">
                <h3 class="actor-name">${actor.name}</h3>
                <p class="actor-known-for">${knownFor}</p>
            </div>
        </div>
    `;
}

// AI result rendering removed

function renderSearchResults(data) {
    const container = document.getElementById('search-results');
    let html = '';

    if (data.movie_results && data.movie_results.length > 0) {
        html += `
            <div class="search-section">
                <h3>Movies</h3>
                <div class="media-grid">
                    ${data.movie_results.map(item => createMediaCard(item, 'movie')).join('')}
                </div>
            </div>
        `;
    }

    if (data.tv_results && data.tv_results.length > 0) {
        html += `
            <div class="search-section">
                <h3>TV Shows</h3>
                <div class="media-grid">
                    ${data.tv_results.map(item => createMediaCard(item, 'tv')).join('')}
                </div>
            </div>
        `;
    }

    if (data.person_results && data.person_results.length > 0) {
        html += `
            <div class="search-section">
                <h3>Actors</h3>
                <div class="actors-grid">
                    ${data.person_results.map(actor => createActorCard(actor)).join('')}
                </div>
            </div>
        `;
    }

    if (!html) {
        html = '<p class="text-center">No results found</p>';
    }

    container.innerHTML = html;
}

// Detail page functions
async function showDetails(id, type) {
    const modal = document.getElementById('detail-page');
    modal.classList.add('active');
    document.getElementById('detail-content').innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner"></i><p>Loading details...</p></div>';

    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';

    try {
        const endpoint = type === 'tv' ? 'get_tv_details.php' : 'get_movie_details.php';
        const response = await fetch(`api/${endpoint}?id=${id}`);
        const data = await response.json();

        renderDetailPage(data, type);
    } catch (error) {
        console.error('Error loading details:', error);
        document.getElementById('detail-content').innerHTML = '<p class="error">Failed to load details</p>';
    }
}

async function showActorDetails(id) {
    const modal = document.getElementById('detail-page');
    modal.classList.add('active');
    document.getElementById('detail-content').innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner"></i><p>Loading actor details...</p></div>';

    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';

    try {
        const response = await fetch(`api/get_actor_details.php?id=${id}`);
        const data = await response.json();

        renderActorDetailPage(data);
    } catch (error) {
        console.error('Error loading actor details:', error);
        document.getElementById('detail-content').innerHTML = '<p class="error">Failed to load actor details</p>';
    }
}

function renderDetailPage(data, type) {
    const title = data.title || data.name;
    const releaseDate = data.release_date || data.first_air_date || '';
    const year = releaseDate ? new Date(releaseDate).getFullYear() : '';
    const rating = data.vote_average ? data.vote_average.toFixed(1) : 'N/A';
    const runtime = data.runtime || (data.episode_run_time && data.episode_run_time[0]) || '';
    const posterPath = data.poster_path ?
        `https://image.tmdb.org/t/p/w500${data.poster_path}` :
        'assets/images/no-image.svg';

    // Update page title
    document.title = `${title}${year ? ` (${year})` : ''} - MediaVerse`;

    // Create clickable genre tags
    const genreHTML = data.genres ? data.genres.map(g =>
        `<span class="genre-tag" onclick="searchByGenre('${g.name}', '${type}')" title="Search for ${g.name}">${g.name}</span>`
    ).join(' ') : '';

    const backdropPath = data.backdrop_path ?
        `https://image.tmdb.org/t/p/w1280${data.backdrop_path}` :
        'assets/images/no-backdrop.svg';

    let html = `
        ${data.backdrop_path ? `
        <div class="detail-backdrop">
            <img src="${backdropPath}" alt="${title}" loading="lazy">
            <div class="backdrop-overlay"></div>
        </div>
        ` : ''}
        
        <div class="detail-header">
            <div class="detail-poster">
                <img src="${posterPath}" alt="${title}">
            </div>
            <div class="detail-info">
                <h1 class="detail-title">${title}</h1>
                ${data.tagline ? `<p class="detail-tagline">"${data.tagline}"</p>` : ''}
                
                <div class="detail-meta">
                    <div class="detail-meta-item">
                        <i class="fas fa-calendar"></i>
                        <span>${year}</span>
                    </div>
                    ${runtime ? `
                        <div class="detail-meta-item">
                            <i class="fas fa-clock"></i>
                            <span>${runtime} min</span>
                        </div>
                    ` : ''}
                    ${genreHTML ? `
                        <div class="detail-meta-item genre-container">
                            <i class="fas fa-tags"></i>
                            <span class="genres-list">${genreHTML}</span>
                        </div>
                    ` : ''}
                    <div class="detail-rating">
                        <i class="fas fa-star"></i>
                        <span>${rating}/10</span>
                    </div>
                </div>
                
                ${data.overview ? `<p class="detail-overview">${data.overview}</p>` : ''}
            </div>
        </div>
        
        <div class="detail-sections">
    `;

    // TV Show Seasons Section (First - right after header)
    if (type === 'tv' && data.seasons_with_episodes) {
        html += renderSeasonsSection(data.seasons_with_episodes, data.id);
    }

    // Movie Collection Section (First for movies)
    if (type === 'movie' && data.collection_details) {
        html += renderCollectionSection(data.collection_details);
    }

    // Streaming Options Section
    html += renderStreamingSection(data, type);

    // Videos section
    if (data.videos && data.videos.results && data.videos.results.length > 0) {
        html += `
            <div class="detail-section">
                <h3><i class="fas fa-video"></i>Videos & Trailers</h3>
                <div class="videos-grid">
                    ${data.videos.results.slice(0, 6).map(video => `
                        <div class="video-item" onclick="openVideo('${video.key}')">
                            <div class="video-thumbnail">
                                <img src="https://img.youtube.com/vi/${video.key}/mqdefault.jpg" alt="${video.name}">
                                <div class="play-button">
                                    <i class="fas fa-play"></i>
                                </div>
                            </div>
                            <div class="video-info">
                                <h4>${video.name}</h4>
                                <p>${video.type}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    // Cast & Crew section
    if (data.credits && ((data.credits.cast && data.credits.cast.length > 0) || (data.credits.crew && data.credits.crew.length > 0))) {
        const castToShow = data.credits.cast?.slice(0, 12) || [];
        const crewToShow = data.credits.crew?.slice(0, 12) || [];
        const hasMoreCast = data.credits.cast && data.credits.cast.length > 12;
        const hasMoreCrew = data.credits.crew && data.credits.crew.length > 12;

        html += `
            <div class="detail-section">
                <h3>Cast & Crew</h3>
                ${data.credits.cast && data.credits.cast.length > 0 ? `
                <div class="cast-crew-section">
                    <h4>Cast</h4>
                    <div class="cast-grid" id="cast-grid-preview">
                        ${castToShow.map(person => `
                            <div class="cast-member" onclick="showActorDetails(${person.id})">
                                <div class="cast-avatar">
                                    <img src="${person.profile_path ?
                `https://image.tmdb.org/t/p/w200${person.profile_path}` :
                'assets/images/no-avatar.svg'}" 
                                         alt="${person.name}" loading="lazy">
                                </div>
                                <div class="cast-name">${person.name}</div>
                                <div class="cast-character">${person.character || ''}</div>
                            </div>
                        `).join('')}
                    </div>
                    ${hasMoreCast ? `
                    <div class="cast-grid hidden" id="cast-grid-full">
                        ${data.credits.cast.slice(12).map(person => `
                            <div class="cast-member" onclick="showActorDetails(${person.id})">
                                <div class="cast-avatar">
                                    <img src="${person.profile_path ?
                        `https://image.tmdb.org/t/p/w200${person.profile_path}` :
                        'assets/images/no-avatar.svg'}" 
                                         alt="${person.name}" loading="lazy">
                                </div>
                                <div class="cast-name">${person.name}</div>
                                <div class="cast-character">${person.character || ''}</div>
                            </div>
                        `).join('')}
                    </div>
                    <button class="show-more-btn" onclick="toggleCastCrew('cast')">
                        <span id="cast-btn-text">Show All Cast (${data.credits.cast.length})</span>
                        <i class="fas fa-chevron-down" id="cast-btn-icon"></i>
                    </button>
                    ` : ''}
                </div>
                ` : ''}
                
                ${data.credits.crew && data.credits.crew.length > 0 ? `
                <div class="cast-crew-section">
                    <h4>Crew</h4>
                    <div class="crew-grid" id="crew-grid-preview">
                        ${crewToShow.map(person => `
                            <div class="crew-member" onclick="showActorDetails(${person.id})">
                                <div class="crew-avatar">
                                    <img src="${person.profile_path ?
                                `https://image.tmdb.org/t/p/w200${person.profile_path}` :
                                'assets/images/no-avatar.svg'}" 
                                         alt="${person.name}" loading="lazy">
                                </div>
                                <div class="crew-name">${person.name}</div>
                                <div class="crew-job">${person.job || ''}</div>
                            </div>
                        `).join('')}
                    </div>
                    ${hasMoreCrew ? `
                    <div class="crew-grid hidden" id="crew-grid-full">
                        ${data.credits.crew.slice(12).map(person => `
                            <div class="crew-member" onclick="showActorDetails(${person.id})">
                                <div class="crew-avatar">
                                    <img src="${person.profile_path ?
                                        `https://image.tmdb.org/t/p/w200${person.profile_path}` :
                                        'assets/images/no-avatar.svg'}" 
                                         alt="${person.name}" loading="lazy">
                                </div>
                                <div class="crew-name">${person.name}</div>
                                <div class="crew-job">${person.job || ''}</div>
                            </div>
                        `).join('')}
                    </div>
                    <button class="show-more-btn" onclick="toggleCastCrew('crew')">
                        <span id="crew-btn-text">Show All Crew (${data.credits.crew.length})</span>
                        <i class="fas fa-chevron-down" id="crew-btn-icon"></i>
                    </button>
                    ` : ''}
                </div>
                ` : ''}
            </div>
        `;
    }

    html += '</div>';

    document.getElementById('detail-content').innerHTML = html;
}

function renderActorDetailPage(data) {
    const profilePath = data.profile_path ?
        `https://image.tmdb.org/t/p/w500${data.profile_path}` :
        'assets/images/no-image.svg';

    const birthday = data.birthday ? new Date(data.birthday).toLocaleDateString() : '';
    const age = data.birthday ? new Date().getFullYear() - new Date(data.birthday).getFullYear() : '';

    let html = `
        <div class="detail-header">
            <div class="detail-poster">
                <img src="${profilePath}" alt="${data.name}">
            </div>
            <div class="detail-info">
                <h1 class="detail-title">${data.name}</h1>
                
                <div class="detail-meta">
                    ${birthday ? `
                        <div class="detail-meta-item">
                            <i class="fas fa-birthday-cake"></i>
                            <span>${birthday}${age ? ` (${age} years old)` : ''}</span>
                        </div>
                    ` : ''}
                    ${data.place_of_birth ? `
                        <div class="detail-meta-item">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${data.place_of_birth}</span>
                        </div>
                    ` : ''}
                    ${data.known_for_department ? `
                        <div class="detail-meta-item">
                            <i class="fas fa-briefcase"></i>
                            <span>${data.known_for_department}</span>
                        </div>
                    ` : ''}
                </div>
                
                ${data.biography ? `<p class="detail-overview">${data.biography}</p>` : ''}
            </div>
        </div>
        
        <div class="detail-sections">
    `;

    // Movie credits
    if (data.movie_credits && data.movie_credits.cast && data.movie_credits.cast.length > 0) {
        html += `
            <div class="detail-section">
                <h3>Movies</h3>
                <div class="media-grid">
                    ${data.movie_credits.cast.slice(0, 12).map(movie => createMediaCard(movie, 'movie')).join('')}
                </div>
            </div>
        `;
    }

    // TV credits
    if (data.tv_credits && data.tv_credits.cast && data.tv_credits.cast.length > 0) {
        html += `
            <div class="detail-section">
                <h3>TV Shows</h3>
                <div class="media-grid">
                    ${data.tv_credits.cast.slice(0, 12).map(show => createMediaCard(show, 'tv')).join('')}
                </div>
            </div>
        `;
    }

    html += '</div>';

    document.getElementById('detail-content').innerHTML = html;
}

function closeDetailPage() {
    document.getElementById('detail-page').classList.remove('active');
    // Restore body scroll
    document.body.style.overflow = '';
    // Reset page title
    document.title = 'MediaVerse - Your Ultimate Entertainment Hub';
}

// Utility functions
function updatePagination(type, currentPage, totalPages) {
    const prevButton = document.getElementById(`${type}-prev`);
    const nextButton = document.getElementById(`${type}-next`);
    const pageInfo = document.getElementById(`${type}-page-info`);

    prevButton.disabled = currentPage <= 1;
    nextButton.disabled = currentPage >= totalPages;
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function playVideo(videoKey) {
    window.open(`https://www.youtube.com/watch?v=${videoKey}`, '_blank');
}

// Helper function to render streaming options
function renderStreamingSection(data, type) {
    const sites = [
        { url: "https://hdtodayz.to/search/", icon: "🎬", name: "HDTodayZ" },
        //{url: "https://popcornmovies.to/search/", icon: "🍿", name: "Popcorn Movies"},
        //{url: "https://hexa.watch/search?q=", icon: "⬡", name: "Hexa Watch"},
    ];

    let html = `
        <div class="detail-section">
            <h3><i class="fas fa-tv"></i> Where to Watch</h3>
            <div class="streaming-options">
    `;

    // Official streaming providers
    if (data.watch_providers && data.watch_providers.results) {
        const providers = data.watch_providers.results;
        const regions = ['US', 'CA', 'GB']; // Priority regions

        let foundProviders = false;
        for (const region of regions) {
            if (providers[region]) {
                foundProviders = true;
                const regionData = providers[region];

                html += `<div class="streaming-category">`;

                // Streaming (flatrate)
                if (regionData.flatrate && regionData.flatrate.length > 0) {
                    html += `
                        <div class="streaming-group">
                            <h4><i class="fas fa-play"></i> Stream</h4>
                            <div class="provider-list">
                                ${regionData.flatrate.map(provider => `
                                    <div class="provider-item" onclick="openProvider('${provider.provider_name}', '${data.title || data.name}')" title="${provider.provider_name}">
                                        <img src="https://image.tmdb.org/t/p/w92${provider.logo_path}" alt="${provider.provider_name}" />
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `;
                }

                // Rent
                if (regionData.rent && regionData.rent.length > 0) {
                    html += `
                        <div class="streaming-group">
                            <h4><i class="fas fa-dollar-sign"></i> Rent</h4>
                            <div class="provider-list">
                                ${regionData.rent.map(provider => `
                                    <div class="provider-item" onclick="openProvider('${provider.provider_name}', '${data.title || data.name}')" title="${provider.provider_name}">
                                        <img src="https://image.tmdb.org/t/p/w92${provider.logo_path}" alt="${provider.provider_name}" />
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `;
                }

                // Buy
                if (regionData.buy && regionData.buy.length > 0) {
                    html += `
                        <div class="streaming-group">
                            <h4><i class="fas fa-shopping-cart"></i> Buy</h4>
                            <div class="provider-list">
                                ${regionData.buy.map(provider => `
                                    <div class="provider-item" onclick="openProvider('${provider.provider_name}', '${data.title || data.name}')" title="${provider.provider_name}">
                                        <img src="https://image.tmdb.org/t/p/w92${provider.logo_path}" alt="${provider.provider_name}" />
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `;
                }

                html += `</div>`;
                break; // Use first available region
            }
        }
    }

    // Alternative streaming sites
    html += `
        <div class="streaming-category">
            <div class="streaming-group">
                <h4><i class="fas fa-globe"></i> Alternative Sources</h4>
                <div class="provider-list">
                    ${sites.map(site => `
                        <div class="provider-item alternative" onclick="openAlternativeStream('${site.url}', '${data.title || data.name}')" title="${site.name}">
                            <div class="provider-icon">${site.icon}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;

    html += `
            </div>
        </div>
    `;

    // Similar content section
    if (data.similar && data.similar.results && data.similar.results.length > 0) {
        const contentType = type === 'movie' ? 'Movies' : 'TV Shows';
        html += `
            <div class="detail-section">
                <h3>Similar ${contentType}</h3>
                <div class="media-grid">
                    ${data.similar.results.slice(0, 12).map(item => createMediaCard(item, type)).join('')}
                </div>
            </div>
        `;
    }

    // Recommendations section
    if (data.recommendations && data.recommendations.results && data.recommendations.results.length > 0) {
        const contentType = type === 'movie' ? 'Movies' : 'TV Shows';
        html += `
            <div class="detail-section">
                <h3>Recommended ${contentType}</h3>
                <div class="media-grid">
                    ${data.recommendations.results.slice(0, 12).map(item => createMediaCard(item, type)).join('')}
                </div>
            </div>
        `;
    }

    return html;
}

// Helper function to render TV seasons and episodes
function renderSeasonsSection(seasons, tvId) {
    if (!seasons || seasons.length === 0) return '';

    let html = `
        <div class="detail-section">
            <h3><i class="fas fa-list"></i> Seasons & Episodes</h3>
            <div class="seasons-wrapper">
                <div class="seasons-header" onclick="toggleAllSeasons()">
                    <div class="seasons-title">
                        <i class="fas fa-tv"></i>
                        <span>${seasons.filter(s => s.season_number > 0).length} Season(s)</span>
                    </div>
                    <i class="fas fa-chevron-down seasons-main-toggle"></i>
                </div>
                <div class="seasons-container" id="all-seasons-container" style="display: none;">
    `;

    seasons.forEach((season, index) => {
        if (season.season_number <= 0) return; // Skip special seasons (season 0)

        const seasonId = `season-${season.season_number}`;

        html += `
            <div class="season-item">
                <div class="season-header" onclick="toggleSeason('${seasonId}')">
                    <div class="season-info">
                        <img src="${season.poster_path ?
                `https://image.tmdb.org/t/p/w154${season.poster_path}` :
                'assets/images/no-image.svg'}" 
                             alt="${season.name}" class="season-poster" />
                        <div class="season-details">
                            <h4>${season.name}</h4>
                            <p>${season.episodes && season.episodes.length > 0 ? season.episodes.length : (season.episode_count || 0)} episodes</p>
                            ${season.air_date ? `<p>Aired: ${new Date(season.air_date).getFullYear()}</p>` : ''}
                            ${season.overview ? `<p class="season-overview">${season.overview}</p>` : ''}
                        </div>
                    </div>
                    <i class="fas fa-chevron-down season-toggle"></i>
                </div>
                <div class="episodes-container" id="${seasonId}" style="display: none;">
        `;

        if (season.episodes && season.episodes.length > 0) {
            html += `
                <div class="episodes-grid">
                    ${season.episodes.map(episode => `
                        <div class="episode-item">
                            <div class="episode-image">
                                <img src="${episode.still_path ?
                    `https://image.tmdb.org/t/p/w300${episode.still_path}` :
                    'assets/images/no-image.svg'}" 
                                     alt="${episode.name}" loading="lazy" />
                                <div class="episode-number">E${episode.episode_number}</div>
                            </div>
                            <div class="episode-info">
                                <h5>${episode.name}</h5>
                                <p class="episode-runtime">${episode.runtime ? episode.runtime + ' min' : ''}</p>
                                <p class="episode-rating">
                                    ${episode.vote_average ?
                    `<i class="fas fa-star"></i> ${episode.vote_average.toFixed(1)}` :
                    ''
                }
                                </p>
                                ${episode.overview ? `<p class="episode-overview">${episode.overview}</p>` : ''}
                                ${episode.air_date ? `<p class="episode-date">Aired: ${new Date(episode.air_date).toLocaleDateString()}</p>` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
        } else {
            html += `<p class="no-episodes">Episode details not available</p>`;
        }

        html += `
                </div>
            </div>
        `;
    });

    html += `
                </div>
            </div>
        </div>
    `;

    return html;
}

// Helper function to render movie collection
function renderCollectionSection(collection) {
    if (!collection || !collection.parts) return '';

    let html = `
        <div class="detail-section">
            <h3><i class="fas fa-film"></i> ${collection.name}</h3>
    `;

    if (collection.overview) {
        html += `<p class="collection-overview">${collection.overview}</p>`;
    }

    html += `
            <div class="collection-movies">
                ${collection.parts
            .sort((a, b) => new Date(a.release_date || 0) - new Date(b.release_date || 0))
            .map(movie => `
                        <div class="collection-movie" onclick="showDetails(${movie.id}, 'movie')">
                            <div class="collection-poster">
                                <img src="${movie.poster_path ?
                    `https://image.tmdb.org/t/p/w300${movie.poster_path}` :
                    'assets/images/no-image.svg'}" 
                                     alt="${movie.title}" loading="lazy" />
                            </div>
                            <div class="collection-movie-info">
                                <h5>${movie.title}</h5>
                                <p>${movie.release_date ? new Date(movie.release_date).getFullYear() : 'TBA'}</p>
                                <div class="collection-rating">
                                    <i class="fas fa-star"></i>
                                    <span>${movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A'}</span>
                                </div>
                            </div>
                        </div>
                    `).join('')}
            </div>
        </div>
    `;

    return html;
}

// Toggle cast and crew visibility
function toggleCastCrew(type) {
    const previewGrid = document.getElementById(`${type}-grid-preview`);
    const fullGrid = document.getElementById(`${type}-grid-full`);
    const btnText = document.getElementById(`${type}-btn-text`);
    const btnIcon = document.getElementById(`${type}-btn-icon`);

    if (fullGrid.classList.contains('hidden')) {
        fullGrid.classList.remove('hidden');
        btnText.textContent = `Show Less ${type === 'cast' ? 'Cast' : 'Crew'}`;
        btnIcon.classList.remove('fa-chevron-down');
        btnIcon.classList.add('fa-chevron-up');
    } else {
        fullGrid.classList.add('hidden');
        const totalCount = document.querySelectorAll(`.${type}-member`).length;
        btnText.textContent = `Show All ${type === 'cast' ? 'Cast' : 'Crew'} (${totalCount})`;
        btnIcon.classList.remove('fa-chevron-up');
        btnIcon.classList.add('fa-chevron-down');
    }
}

// Streaming and interaction functions
function openProvider(providerName, title) {
    const searchQuery = encodeURIComponent(title);
    const cleanTitle = title.replace(/[:\-–—]/g, ' ').replace(/\s+/g, ' ').trim();
    const urlSafeTitle = encodeURIComponent(cleanTitle);
    let url;
    let appUrl = null; // For deep linking to native apps

    switch (providerName.toLowerCase()) {
        case 'netflix':
            url = `https://www.netflix.com/search?q=${searchQuery}`;
            appUrl = `netflix://www.netflix.com/search?q=${searchQuery}`;
            break;
        case 'amazon prime video':
        case 'prime video':
            url = `https://www.amazon.com/s?k=${searchQuery}&i=prime-instant-video`;
            appUrl = `https://app.primevideo.com/search?q=${searchQuery}`;
            break;
        case 'hulu':
            url = `https://www.hulu.com/search?q=${searchQuery}`;
            appUrl = `hulu://search/${searchQuery}`;
            break;
        case 'disney plus':
        case 'disney+':
            url = `https://www.disneyplus.com/search?q=${searchQuery}`;
            appUrl = `disneyplus://search/${searchQuery}`;
            break;
        case 'hbo max':
        case 'max':
            url = `https://play.max.com/search?q=${searchQuery}`;
            appUrl = `max://search?q=${searchQuery}`;
            break;
        case 'apple tv plus':
        case 'apple tv+':
            url = `https://tv.apple.com/search?term=${searchQuery}`;
            appUrl = `videos://tv.apple.com/search?term=${searchQuery}`;
            break;
        case 'paramount plus':
        case 'paramount+':
            url = `https://www.paramountplus.com/search/?query=${searchQuery}`;
            appUrl = `paramountplus://search?query=${searchQuery}`;
            break;
        case 'peacock':
            url = `https://www.peacocktv.com/search?q=${searchQuery}`;
            appUrl = `peacock://search?q=${searchQuery}`;
            break;
        case 'youtube':
            url = `https://www.youtube.com/results?search_query=${searchQuery}`;
            appUrl = `youtube://results?search_query=${searchQuery}`;
            break;
        case 'google play movies & tv':
        case 'google play':
            url = `https://play.google.com/store/search?q=${searchQuery}&c=movies`;
            break;
        case 'vudu':
            url = `https://www.vudu.com/content/movies/search?searchString=${searchQuery}`;
            appUrl = `vudu://search?q=${searchQuery}`;
            break;
        default:
            // Generic search - opens service's main site with Google search
            url = `https://www.google.com/search?q=${searchQuery}+${encodeURIComponent(providerName)}+watch+stream`;
    }

    // Try to open native app first, fallback to web
    if (appUrl) {
        // Create hidden iframe to trigger app open
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = appUrl;
        document.body.appendChild(iframe);

        // Fallback to web URL after short delay
        setTimeout(() => {
            document.body.removeChild(iframe);
            window.open(url, '_blank');
        }, 1500);
    } else {
        window.open(url, '_blank');
    }
}

function openAlternativeStream(baseUrl, title) {
    let searchQuery = title;

    // Special handling for HDTodayZ - replace spaces with hyphens
    if (baseUrl.includes('hdtodayz.to')) {
        searchQuery = title.replace(/\s+/g, '-').toLowerCase();
    } else {
        searchQuery = encodeURIComponent(title);
    }

    const url = baseUrl + searchQuery;
    window.open(url, '_blank');
}

function toggleSeason(seasonId) {
    const episodesContainer = document.getElementById(seasonId);
    const toggleIcon = episodesContainer.previousElementSibling.querySelector('.season-toggle');

    if (episodesContainer.style.display === 'none') {
        episodesContainer.style.display = 'block';
        toggleIcon.classList.remove('fa-chevron-down');
        toggleIcon.classList.add('fa-chevron-up');
    } else {
        episodesContainer.style.display = 'none';
        toggleIcon.classList.remove('fa-chevron-up');
        toggleIcon.classList.add('fa-chevron-down');
    }
}

function toggleAllSeasons() {
    const seasonsContainer = document.getElementById('all-seasons-container');
    const toggleIcon = document.querySelector('.seasons-main-toggle');

    if (seasonsContainer.style.display === 'none') {
        seasonsContainer.style.display = 'block';
        toggleIcon.classList.remove('fa-chevron-down');
        toggleIcon.classList.add('fa-chevron-up');
    } else {
        seasonsContainer.style.display = 'none';
        toggleIcon.classList.remove('fa-chevron-up');
        toggleIcon.classList.add('fa-chevron-down');
    }
}

// Search by genre function
function searchByGenre(genreName, mediaType) {
    closeDetailPage();
    performSearch(genreName);
}

// Navigation search functionality
// Nav search function removed (search feature disabled)
// Chat Widget Functions
function toggleChat() {
    const chatContainer = document.getElementById('chatContainer');
    const chatBubble = document.getElementById('chatBubble');

    if (chatContainer.classList.contains('active')) {
        chatContainer.classList.remove('active');
        chatBubble.classList.remove('hidden');
    } else {
        chatContainer.classList.add('active');
        chatBubble.classList.add('hidden');
    }
}

function sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();

    if (message === '') return;

    // Add user message
    addChatMessage(message, 'user');
    input.value = '';

    // Show typing indicator
    showTyping();

    // Get recommendation or search results from API
    fetch(`api/chat_recommend.php?query=${encodeURIComponent(message)}`)
        .then(response => response.json())
        .then(data => {
            removeTyping();
            addChatMessage(data.message, 'bot');
        })
        .catch(error => {
            removeTyping();
            addChatMessage('Sorry, something went wrong. Please try again.', 'bot');
            console.error('Chat error:', error);
        });
}

function addChatMessage(text, type) {
    const messagesContainer = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${type}-message`;

    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.innerHTML = text;

    messageDiv.appendChild(contentDiv);
    messagesContainer.appendChild(messageDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    // Add click handlers to result items
    const resultItems = contentDiv.querySelectorAll('.chat-result-item');
    resultItems.forEach(item => {
        item.addEventListener('click', function () {
            const id = this.getAttribute('data-id');
            const type = this.getAttribute('data-type');
            if (id && type) {
                showDetails(id, type);
            }
        });
    });
}

function showTyping() {
    const messagesContainer = document.getElementById('chatMessages');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chat-message bot-message typing-indicator';
    typingDiv.id = 'typingIndicator';
    typingDiv.innerHTML = '<div class="message-content"><span></span><span></span><span></span></div>';
    messagesContainer.appendChild(typingDiv);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function removeTyping() {
    const typing = document.getElementById('typingIndicator');
    if (typing) typing.remove();
}

function openVideo(videoKey) {
    if (videoKey) {
        window.open(`https://www.youtube.com/watch?v=${videoKey}`, '_blank');
    }
}

// Initialize chat input Enter key listener
document.addEventListener('DOMContentLoaded', function () {
    const chatInput = document.getElementById('chatInput');
    if (chatInput) {
        chatInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                sendMessage();
            }
        });
    }
});
