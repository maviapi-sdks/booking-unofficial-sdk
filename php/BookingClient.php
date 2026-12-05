<?php

// Unofficial Booking.com API client for PHP.
// Not affiliated with Booking.com. Endpoint reference: https://maviapi.com/apis/booking

declare(strict_types=1);

namespace BookingSdk;

/** An error status answered by the API. */
class ApiError extends \RuntimeException
{
    public function __construct(
        public readonly int $status,
        public readonly string $errorCode,
        string $message,
    ) {
        parent::__construct("$status $errorCode: $message", $status);
    }
}

class BookingClient
{
    public const DEMO_KEY = 'mvk_test_playground_5f3c1a8d';

    private string $apiKey;
    private string $baseUrl;

    /**
     * With no $apiKey it uses the MAVIAPI_API_KEY environment variable, then the
     * shared demo key.
     */
    public function __construct(?string $apiKey = null, ?string $baseUrl = null, private int $timeout = 120)
    {
        $this->apiKey = $apiKey ?: (getenv('MAVIAPI_API_KEY') ?: self::DEMO_KEY);
        $root = $baseUrl ?: (getenv('MAVIAPI_BASE_URL') ?: 'https://api.maviapi.com');
        $this->baseUrl = rtrim($root, '/') . '/v1/sites/booking';
    }

    /**
     * A Booking.com destination search with full property details attached to the top
     * results.
     *
     * Same results and order as /search, 25 per page. detail is null for a result whose
     * details could not be fetched, and absent beyond the first detail_count results or
     * when details=false.
     *
     * Each successful request uses 25 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   $q (string): destination free text (city, region, landmark), e.g. "Rome"
     *   $checkin (string): check-in date YYYY-MM-DD (pair with checkout; prices appear
     *     only with dates)
     *   $checkout (string): check-out date YYYY-MM-DD
     *   $adults (integer): number of adults
     *   $children (integer): number of children (each taken as 10 years old)
     *   $rooms (integer): number of rooms
     *   $page (integer): result page, 1-based; page n holds results (n-1)*25+1 .. n*25
     *   $details (boolean): true to enrich the top results with full property details
     *   $detail_count (integer): how many top results to enrich, 1-5
     *   $limit (integer): Rows in one page, 1 to 200 (default 50)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $fields (string): Row fields to keep in a list answer, comma separated (at most
     *     50). A dot reaches into an object, or into each object of an array (venue.city).
     *     A name no row has is a 400 that lists the fields a row has
     *   $cursor (string): pagination.next_cursor of the previous page, sent with the
     *     same other params: the next page of the same stored copy of the list, so a walk
     *     never skips or repeats a row when the cache refreshes or the site reorders. A
     *     cursor for other params is 400 invalid_cursor; a copy that is gone is 410
     *     cursor_expired (start again without cursor)
     *   $max_age (integer): Serve a stored answer only when it was read at most this
     *     many seconds ago (0 to 86400); older, the site is read again. Without it a
     *     stored answer is served up to the operation's x-maviapi-stored-for seconds old.
     *     0 is refresh=true. Any other value is 400 invalid_max_age
     *
     * @return array<string, mixed>
     */
    public function explore(?string $q = null, ?string $checkin = null, ?string $checkout = null, ?int $adults = null, ?int $children = null, ?int $rooms = null, ?int $page = null, ?bool $details = null, ?int $detail_count = null, ?int $limit = null, ?int $offset = null, ?string $fields = null, ?string $cursor = null, ?int $max_age = null): array
    {
        return $this->get('/explore', ['q' => $q, 'checkin' => $checkin, 'checkout' => $checkout, 'adults' => $adults, 'children' => $children, 'rooms' => $rooms, 'page' => $page, 'details' => $details, 'detail_count' => $detail_count, 'limit' => $limit, 'offset' => $offset, 'fields' => $fields, 'cursor' => $cursor, 'max_age' => $max_age]);
    }

    /**
     * One Booking.com property with description, address, guest review score and main
     * photo.
     *
     * The lowest total stay price is given when stay dates are given; it is null without
     * dates or when nothing is available.
     *
     * Each successful request uses 25 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   $country (string, required): Booking country code, the part before "/" in a
     *     search result's hotel_id, e.g. "nl"
     *   $slug (string, required): Booking property slug, the part after "/" in a search
     *     result's hotel_id, e.g. "hotelmaxadam"
     *   $checkin (string): check-in date YYYY-MM-DD (pair with checkout)
     *   $checkout (string): check-out date YYYY-MM-DD
     *   $adults (integer): number of adults
     *   $rooms (integer): number of rooms
     *   $max_age (integer): Serve a stored answer only when it was read at most this
     *     many seconds ago (0 to 86400); older, the site is read again. Without it a
     *     stored answer is served up to the operation's x-maviapi-stored-for seconds old.
     *     0 is refresh=true. Any other value is 400 invalid_max_age
     *
     * @return array<string, mixed>
     */
    public function hotelByCountryAndSlug(string $country, string $slug, ?string $checkin = null, ?string $checkout = null, ?int $adults = null, ?int $rooms = null, ?int $max_age = null): array
    {
        return $this->get('/hotel/{country}/{slug}', ['country' => $country, 'slug' => $slug, 'checkin' => $checkin, 'checkout' => $checkout, 'adults' => $adults, 'rooms' => $rooms, 'max_age' => $max_age]);
    }

    /**
     * Properties Booking.com lists for a destination, in its popularity order, 25 per
     * page.
     *
     * When stay dates are given, each row carries the total stay price. total is how many
     * properties Booking holds for the search.
     *
     * Each successful request uses 25 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   $location (string): destination free text (city, region, landmark), e.g.
     *     "Amsterdam"
     *   $checkin (string): check-in date YYYY-MM-DD (pair with checkout; prices appear
     *     only with dates)
     *   $checkout (string): check-out date YYYY-MM-DD
     *   $adults (integer): number of adults
     *   $children (integer): number of children (each taken as 10 years old)
     *   $rooms (integer): number of rooms
     *   $page (integer): result page, 1-based; page n holds results (n-1)*25+1 .. n*25
     *   $limit (integer): Rows in one page, 1 to 200 (default 50)
     *   $offset (integer): Rows to skip before the page starts (default 0)
     *   $fields (string): Row fields to keep in a list answer, comma separated (at most
     *     50). A dot reaches into an object, or into each object of an array (venue.city).
     *     A name no row has is a 400 that lists the fields a row has
     *   $cursor (string): pagination.next_cursor of the previous page, sent with the
     *     same other params: the next page of the same stored copy of the list, so a walk
     *     never skips or repeats a row when the cache refreshes or the site reorders. A
     *     cursor for other params is 400 invalid_cursor; a copy that is gone is 410
     *     cursor_expired (start again without cursor)
     *   $max_age (integer): Serve a stored answer only when it was read at most this
     *     many seconds ago (0 to 86400); older, the site is read again. Without it a
     *     stored answer is served up to the operation's x-maviapi-stored-for seconds old.
     *     0 is refresh=true. Any other value is 400 invalid_max_age
     *
     * @return array<string, mixed>
     */
    public function search(?string $location = null, ?string $checkin = null, ?string $checkout = null, ?int $adults = null, ?int $children = null, ?int $rooms = null, ?int $page = null, ?int $limit = null, ?int $offset = null, ?string $fields = null, ?string $cursor = null, ?int $max_age = null): array
    {
        return $this->get('/search', ['location' => $location, 'checkin' => $checkin, 'checkout' => $checkout, 'adults' => $adults, 'children' => $children, 'rooms' => $rooms, 'page' => $page, 'limit' => $limit, 'offset' => $offset, 'fields' => $fields, 'cursor' => $cursor, 'max_age' => $max_age]);
    }

    /**
     * Properties Booking.com holds inside a map area for given stay dates, 100 per page in
     * Booking's popularity order.
     *
     * price_amount is the total for the whole stay. hotel_id (country/slug) works with
     * /hotel, and url carries the dates and guests. `total` is how many properties Booking
     * holds for the area.
     *
     * Each successful request uses 25 credits.
     *
     * An answer is kept up to 6 hours and given again to the same request; `age` (or the
     * `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
     * `max_age=0` to read the site now.
     *
     * Parameters:
     *   $north (string): northern edge of the box, decimal degrees latitude (WGS-84)
     *   $south (string): southern edge of the box, decimal degrees latitude
     *   $east (string): eastern edge of the box, decimal degrees longitude
     *   $west (string): western edge of the box, decimal degrees longitude
     *   $lat (string): centre latitude; with lng and radius_km it replaces the box by
     *     the square reaching radius_km from the centre in each direction (each row then
     *     has distance_km from the centre)
     *   $lng (string): centre longitude
     *   $radius_km (string): half the side of that square, in km (0.1-100)
     *   $checkin (string): check-in date YYYY-MM-DD; defaults to 30 days from today
     *   $checkout (string): check-out date YYYY-MM-DD; defaults to 2 nights after
     *     checkin
     *   $adults (integer): number of adults
     *   $children (integer): number of children (each taken as 10 years old)
     *   $rooms (integer): number of rooms
     *   $currency (string): ISO 4217 code for prices, e.g. "USD"; defaults to EUR
     *   $page (integer): result page, 1-based; page n holds results (n-1)*100+1 .. n*100
     *   $max_age (integer): Serve a stored answer only when it was read at most this
     *     many seconds ago (0 to 86400); older, the site is read again. Without it a
     *     stored answer is served up to the operation's x-maviapi-stored-for seconds old.
     *     0 is refresh=true. Any other value is 400 invalid_max_age
     *
     * @return array<string, mixed>
     */
    public function searchMap(?string $north = null, ?string $south = null, ?string $east = null, ?string $west = null, ?string $lat = null, ?string $lng = null, ?string $radius_km = null, ?string $checkin = null, ?string $checkout = null, ?int $adults = null, ?int $children = null, ?int $rooms = null, ?string $currency = null, ?int $page = null, ?int $max_age = null): array
    {
        return $this->get('/search-map', ['north' => $north, 'south' => $south, 'east' => $east, 'west' => $west, 'lat' => $lat, 'lng' => $lng, 'radius_km' => $radius_km, 'checkin' => $checkin, 'checkout' => $checkout, 'adults' => $adults, 'children' => $children, 'rooms' => $rooms, 'currency' => $currency, 'page' => $page, 'max_age' => $max_age]);
    }

    /**
     * @param array<string, scalar|null> $params
     * @return array<string, mixed>
     */
    private function get(string $path, array $params): array
    {
        $query = [];
        foreach ($params as $name => $value) {
            if ($value === null) {
                continue;
            }
            $text = is_bool($value) ? ($value ? 'true' : 'false') : (string) $value;
            $token = '{' . $name . '}';
            if (str_contains($path, $token)) {
                $path = str_replace($token, rawurlencode($text), $path);
            } else {
                $query[$name] = $text;
            }
        }
        $curl = curl_init($this->baseUrl . $path . ($query ? '?' . http_build_query($query) : ''));
        curl_setopt_array($curl, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => $this->timeout,
            CURLOPT_USERAGENT => 'booking-unofficial-sdk/0.1.0 (php)',
            CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $this->apiKey, 'Accept: application/json'],
        ]);
        $body = curl_exec($curl);
        if ($body === false) {
            throw new ApiError(0, 'network_error', curl_error($curl));
        }
        $status = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);
        $data = json_decode($body, true);
        if ($status >= 400) {
            $detail = is_array($data) ? $data : [];
            throw new ApiError(
                $status,
                (string) ($detail['error'] ?? 'http_error'),
                (string) ($detail['message'] ?? substr($body, 0, 200)),
            );
        }
        return is_array($data) ? $data : [];
    }
}
