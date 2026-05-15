<?php
include "movieAPI.php";
include "tvAPI.php";
include "actorAPI.php";

class TMDBapi{
    /**
     * @var movieAPI
     * call it to be able to access TMDB movie things like search movies, get popular, get genres etc
     */
    public $movie;

    /**
     * @var tvAPI
     * call this to be able to access TMDB tv things like search shows, get popular etc
     */
    public $tv;

    /**
     * @var actorAPI
     * call this to be able to access TMDB actor things like search actor, get popular etc
     */
    public $actor;

    public function __construct()
    {
        $this->movie = new movieAPI($this);
        $this->tv = new tvAPI($this);
        $this->actor = new actorAPI($this);
    }

    /**
     * @var string
     * use this to call different api endpoints
     * example, to get a spefic movie, call
     * $baseURL . search?q=interstellar (searches for interstellar)
     */
    private $baseURL = "https://api.themoviedb.org/3/";

    /**
     * @var string
     * for images, you will need to use this as the base url
     * example
     * image_path = "/lksjdfqljk"
     * to get image use
     * final_url = $tmdbDataURL . image_path;
     */
    public $tmdbDataURL ="https://image.tmdb.org/t/p/w500";
    private $API_KEY = "Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI4Y2EwODFhNjU3ZDJlMjUzZGMzMDI3NDQwYmU1ZmFmYiIsIm5iZiI6MTc1NzYyNDE5OS4yMTksInN1YiI6IjY4YzMzNzg3N2FkZDc4MTQ4YWExNDU0OCIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.POJhal3VTJlEqmJTkutLhs6Vv6qtPJkgnrp0EIl3cN0";

    /**
     * @param $endpoint
     * @return array|null
     * allows for movie, tv, and actors to use the same function to be able to call the TMDB api
     */
    public function makeRequest($endpoint){
        $curl = curl_init();

        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_URL => $this -> baseURL . $endpoint,
            CURLOPT_HTTPHEADER => [
                "Authorization: " . $this->API_KEY,
                "accept: application/json"
            ],
        ]);

        $response = curl_exec($curl);
        $err = curl_error($curl);

        curl_close($curl);

        if ($err) {
            echo "cURL Error: " . $err;
            return null;
        } else {
            return json_decode($response, true);
        }
    }

    public function makePutRequest($endpoint, $body){

    }

    /**
     * @param $query
     * @param $page 1
     *
     * @return array|null
     * @see https://developer.themoviedb.org/reference/search-multi
     * allows to search for movies, tv, and actors in one search bar
     * api only gives back so many results, page will allow for another page to be received from api
     */

    public function search($query, $page = 1){
        return $this->makeRequest("search/multi" . "?query=" . urlencode($query) . "&page=" . $page);
    }
}