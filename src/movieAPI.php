<?php

/**
 * TO DO
 * add review
 * delete review
 *
 */
class movieAPI
{
    private $client;

    public function __construct(TMDBapi $client) {
        $this->client = $client;
    }

    /**
     * @return array|null
     * returns array of all movie genres
     * use this for the "search" / "filter" for the details
     */
    public function getGenres(){
        return $this->client->makeRequest("genre/movie/list");
    }

    /**
     * @param $movieID
     * @return array|null
     * @see https://developer.themoviedb.org/reference/movie-details
     * gets details of a certain movie from that movies ID
     *
     *
 */
    public function getDetails($movieID){
        return $this->client->makeRequest("movie/" . $movieID);
    }

    /**
     * @param $page 1
     * @return array|null
     * @see https://developer.themoviedb.org/reference/movie-popular-list
     * gets popular movies from TMDB (not necessarily the top rated though)
     *
     */
    public function getPopular($page = 1){
        return $this->client->makeRequest("movie/popular?page=" . $page);
    }

    /**
     * @param $query
     * @param $page
     * @return array|null
     * returns movies based on title from the query entered, sometimes there is multiple pages, but not always
     *
     */
    public function getSearchResults($query, $page = 1){
        return $this->client->makeRequest("search/movie?query=" . urlencode($query) . "&page=" . $page);
    }

    /**
     * @param $id
     * @param $page
     * @return array|null
     * @see https://developer.themoviedb.org/reference/movie-watch-providers
     *
     * returns list of movie providers that the movie id provided is on
     * make sure you get the correct language, use link above to know more
     * for example, US netflix vs Canada netflix is different (since different shows/movies are on different countries netflix)
     */
    public function getProviders($id, $page = 1){
        return $this->client->makeRequest("movie/" . $id . "/watch/providers");
    }

    /**
     * @param $id
     * @return array|null
     * @see https://developer.themoviedb.org/reference/movie-credits
     *
     * returns list of actors that was in the movie (could be used on movie details page)
     */
    public function getCredits($id){
        return $this->client->makeRequest("movie/" . $id . "/credits");
    }

    /**
     * @param $id
     * @return array|null
     * @see https://developer.themoviedb.org/reference/movie-external-ids
     * returns list of external ids like facebook or imdb
     */
    public function getSocials($id){
        return $this->client->makeRequest("movie/" . $id . "/external_ids");
    }

    /**
     * @param $id
     * @return array|null
     * @see https://developer.themoviedb.org/reference/movie-images
     * returns list of many, many, backdrops or posters of the movie
     */
    public function getImages($id){
        return $this->client->makeRequest("movie/" . $id . "/images");
    }

    /**
     * @param $id
     * @return array|null
     * @see https://developer.themoviedb.org/reference/movie-keywords
     * returns list of keywords that goes along with the movie, like interstellar would be space, robots, planets, etc
     */
    public function getKeywords($id){
        return $this->client->makeRequest("movie/" . $id . "/keywords");
    }

    /**
     * @param $id
     * @param $page
     * @return array|null
     * @see https://developer.themoviedb.org/reference/movie-lists
     */
    public function getOtherList($id, $page = 1){
        return $this->client->makeRequest("movie/" . $id . "/lists?page=" . $page);
    }

    /**
     * @param $id
     * @param $page
     * @return array|null
     * @see https://developer.themoviedb.org/reference/movie-recommendations
     */
    public function getRecommendations($id, $page = 1){
        return $this->client->makeRequest("movie/" . $id . "/recommendations?page=" . $page);
    }

    /**
     * @param $id
     * @return array|null
     * @see https://developer.themoviedb.org/reference/movie-release-dates
     */
    public function getReleaseDates($id){
        return $this->client->makeRequest("movie/" . $id . "/release_dates");
    }

    /**
     * @param $id
     * @param $page 1
     * @return array|null
     * @see https://developer.themoviedb.org/reference/movie-reviews
     * returns list of reviews for that movie
     */
    public function getReviews($id, $page = 1){
        return $this->client->makeRequest("movie/" . $id . "/reviews?page=" . $page);
    }

    /**
     * @param $id
     * @param $page
     * @return array|null
     * @see https://developer.themoviedb.org/reference/movie-similar
     * returns similar movies based on genre and keywords (not 100 percent according to TMDb)
     */
    public function getSimilar($id, $page = 1){
        return $this->client->makeRequest("movie/" . $id . "/similar?page=" . $page);
    }

    /**
     * @param $page 1
     * @return array|null
     * @see https://developer.themoviedb.org/reference/movie-now-playing-list
     * gets currently playing movies in theaters
     */
    public function getNowPlaying($page = 1){
        return $this->client->makeRequest("movie/now_playing?page=" . $page);
    }

    /**
     * @param $page 1
     * @return array|null
     * @see https://developer.themoviedb.org/reference/movie-top-rated-list
     * gets top rated movies of all time
     */
    public function getTopRated($page = 1){
        return $this->client->makeRequest("movie/top_rated?page=" . $page);
    }

    /**
     * @param $page 1
     * @return array|null
     * @see https://developer.themoviedb.org/reference/movie-upcoming-list
     * gets upcoming movies in theaters
     */
    public function getUpcoming($page = 1){
        return $this->client->makeRequest("movie/upcoming?page=" . $page);
    }

    /**
     * @param $id
     * @return array|null
     * @see https://developer.themoviedb.org/reference/movie-videos
     * returns list of videos for the movie (most for some reason dont have anything though)
     */
    public function getVideos($id){
        return $this->client->makeRequest("movie/" . $id . "/videos");
    }

    /**
     * @param $filters array of filters like genre, year, rating, etc.
     * @return array|null
     * @see https://developer.themoviedb.org/reference/discover-movie
     * discover movies with various filters
     * Example filters: ['with_genres' => '28', 'primary_release_year' => '2023', 'page' => 1] 
     * use this on the search / filter page
     */
    public function discoverMovies($filters = []){
        $queryString = http_build_query($filters);
        return $this->client->makeRequest("discover/movie?" . $queryString);
    }


}