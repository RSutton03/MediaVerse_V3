<?php

class tvAPI
{
    private $client;

    public function __construct(TMDBapi $client) {
        $this->client = $client;
    }

    /**
     * @return array|null
     * returns array of all TV genres
     * use this for the "search" / "filter"
     */
    public function getGenres(){
        return $this->client->makeRequest("genre/tv/list");
    }

    /**
     * @param $tvID
     * @return array|null
     * @see https://developer.themoviedb.org/reference/tv-series-details
     * gets details of a certain TV show from that show's ID
     */
    public function getDetails($tvID){
        return $this->client->makeRequest("tv/" . $tvID);
    }

    /**
     * @param $page 1
     * @return array|null
     * @see https://developer.themoviedb.org/reference/tv-series-popular-list
     * gets popular TV shows from TMDB
     */
    public function getPopular($page = 1){
        return $this->client->makeRequest("tv/popular?page=" . $page);
    }

    /**
     * @param $query
     * @param $page
     * @return array|null
     * @see https://developer.themoviedb.org/reference/search-tv
     * returns TV shows based on title from the query entered
     */
    public function getSearchResults($query, $page = 1){
        return $this->client->makeRequest("search/tv?query=" . urlencode($query) . "&page=" . $page);
    }

    /**
     * @param $page 1
     * @return array|null
     * @see https://developer.themoviedb.org/reference/tv-series-top-rated-list
     * gets top rated TV shows of all time
     */
    public function getTopRated($page = 1){
        return $this->client->makeRequest("tv/top_rated?page=" . $page);
    }

    /**
     * @param $page 1
     * @return array|null
     * @see https://developer.themoviedb.org/reference/tv-series-airing-today-list
     * gets TV shows airing today
     */
    public function getAiringToday($page = 1){
        return $this->client->makeRequest("tv/airing_today?page=" . $page);
    }

    /**
     * @param $page 1
     * @return array|null
     * @see https://developer.themoviedb.org/reference/tv-series-on-the-air-list
     * gets TV shows currently on the air
     */
    public function getOnTheAir($page = 1){
        return $this->client->makeRequest("tv/on_the_air?page=" . $page);
    }

    /**
     * @param $tvID
     * @return array|null
     * @see https://developer.themoviedb.org/reference/tv-series-credits
     * returns list of actors that was in the TV show
     */
    public function getCredits($tvID){
        return $this->client->makeRequest("tv/" . $tvID . "/credits");
    }

    /**
     * @param $tvID
     * @return array|null
     * @see https://developer.themoviedb.org/reference/tv-series-external-ids
     * returns list of external ids like facebook or imdb would be cool to implement these links on tv details page but not really needed
     */
    public function getSocials($tvID){
        return $this->client->makeRequest("tv/" . $tvID . "/external_ids");
    }

    /**
     * @param $tvID
     * @return array|null
     * @see https://developer.themoviedb.org/reference/tv-series-images
     * returns list of backdrops or posters of the TV show
     */
    public function getImages($tvID){
        return $this->client->makeRequest("tv/" . $tvID . "/images");
    }

    /**
     * @param $tvID
     * @return array|null
     * @see https://developer.themoviedb.org/reference/tv-series-keywords
     * returns list of keywords that goes along with the TV show
     */
    public function getKeywords($tvID){
        return $this->client->makeRequest("tv/" . $tvID . "/keywords");
    }

    /**
     * @param $tvID
     * @param $page
     * @return array|null
     * @see https://developer.themoviedb.org/reference/tv-series-recommendations
     * returns recommended TV shows based on the provided show
     */
    public function getRecommendations($tvID, $page = 1){
        return $this->client->makeRequest("tv/" . $tvID . "/recommendations?page=" . $page);
    }

    /**
     * @param $tvID
     * @param $page
     * @return array|null
     * @see https://developer.themoviedb.org/reference/tv-series-reviews
     * returns list of reviews for that TV show
     */
    public function getReviews($tvID, $page = 1){
        return $this->client->makeRequest("tv/" . $tvID . "/reviews?page=" . $page);
    }

    /**
     * @param $tvID
     * @param $page
     * @return array|null
     * @see https://developer.themoviedb.org/reference/tv-series-similar
     * returns similar TV shows based on genre and keywords
     */
    public function getSimilar($tvID, $page = 1){
        return $this->client->makeRequest("tv/" . $tvID . "/similar?page=" . $page);
    }

    /**
     * @param $tvID
     * @return array|null
     * @see https://developer.themoviedb.org/reference/tv-series-videos
     * returns list of videos (trailers, teasers, etc.) for the TV show
     */
    public function getVideos($tvID){
        return $this->client->makeRequest("tv/" . $tvID . "/videos");
    }

    /**
     * @param $tvID
     * @param $seasonNumber
     * @return array|null
     * @see https://developer.themoviedb.org/reference/tv-season-details
     * gets details of a specific season of a TV show
     */
    public function getSeasonDetails($tvID, $seasonNumber){
        return $this->client->makeRequest("tv/" . $tvID . "/season/" . $seasonNumber);
    }

    /**
     * @param $tvID
     * @param $seasonNumber
     * @param $episodeNumber
     * @return array|null
     * @see https://developer.themoviedb.org/reference/tv-episode-details
     * gets details of a specific episode of a TV show
     */
    public function getEpisodeDetails($tvID, $seasonNumber, $episodeNumber){
        return $this->client->makeRequest("tv/" . $tvID . "/season/" . $seasonNumber . "/episode/" . $episodeNumber);
    }

    /**
     * @param $filters
     * @return array|null
     * @see https://developer.themoviedb.org/reference/discover-tv
     * discover TV shows with various filters
     * Example filters: ['with_genres' => '18', 'first_air_date_year' => '2023', 'page' => 1]
     * would be used for the "search" / "filter" page
     */
    public function discoverTvShows($filters = []){
        $queryString = http_build_query($filters);
        return $this->client->makeRequest("discover/tv?" . $queryString);
    }

    /**
     * @param $tvID
     * @return array|null
     * returns streaming providers for the TV show
     */
    public function getProviders($tvID){
        return $this->client->makeRequest("tv/" . $tvID . "/watch/providers");
    }

}