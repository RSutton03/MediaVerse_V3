<?php

class actorAPI
{
    private $client;

    public function __construct(TMDBapi $client) {
        $this->client = $client;
    }

    /**
     * @param $actorID
     * @return array|null
     * @see https://developer.themoviedb.org/reference/person-details
     * gets details of a specific actor/person from their ID 
     */
    public function getDetails($actorID){
        return $this->client->makeRequest("person/" . $actorID);
    }

    /**
     * @param $page 1
     * @return array|null
     * @see https://developer.themoviedb.org/reference/person-popular-list
     * gets popular actors/people from TMDB (not necessarily the top rated though as it can be weird)
     */
    public function getPopular($page = 1){
        return $this->client->makeRequest("person/popular?page=" . $page);
    }

    /**
     * @param $query
     * @param $page
     * @return array|null
     * @see https://developer.themoviedb.org/reference/search-person
     * returns actors based on name from the query entered
     */
    public function getSearchResults($query, $page = 1){
        return $this->client->makeRequest("search/person?query=" . urlencode($query) . "&page=" . $page);
    }

    /**
     * @param $actorID
     * @return array|null
     * @see https://developer.themoviedb.org/reference/person-movie-credits
     * returns list of movies that the actor has been in
     */
    public function getMovieCredits($actorID){
        return $this->client->makeRequest("person/" . $actorID . "/movie_credits");
    }

    /**
     * @param $actorID
     * @return array|null
     * @see https://developer.themoviedb.org/reference/person-tv-credits
     * returns list of TV shows that the actor has been in
     */
    public function getTvCredits($actorID){
        return $this->client->makeRequest("person/" . $actorID . "/tv_credits");
    }

    /**
     * @param $actorID
     * @return array|null
     * @see https://developer.themoviedb.org/reference/person-combined-credits
     * returns combined movie and TV credits for the actor
     */
    public function getCombinedCredits($actorID){
        return $this->client->makeRequest("person/" . $actorID . "/combined_credits");
    }

    /**
     * @param $actorID
     * @return array|null
     * @see https://developer.themoviedb.org/reference/person-external-ids
     * returns external IDs for the actor (IMDb, Instagram, Twitter, etc.) would be cool to try to implement these links on actor details page but not really needed
     */
    public function getSocials($actorID){
        return $this->client->makeRequest("person/" . $actorID . "/external_ids");
    }

    /**
     * @param $actorID
     * @return array|null
     * @see https://developer.themoviedb.org/reference/person-images
     * returns profile images for the actor would probably be used on actor details page
     */
    public function getImages($actorID){
        return $this->client->makeRequest("person/" . $actorID . "/images");
    }

}