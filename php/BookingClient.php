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
     * Search a destination (same results as /search, 25 per page in Booking's popularity
     * order) and attach full property details (description, address, rating scale, large
     * photo, stay price) as `detail` to the top results. `detail` is null for a result
     * whose details could not be fetched and absent beyond the first detail_count results
     * or when details=false.
     *
     * Each successful request uses 25 credits.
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
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function explore(?string $q = null, ?string $checkin = null, ?string $checkout = null, ?int $adults = null, ?int $children = null, ?int $rooms = null, ?int $page = null, ?bool $details = null, ?int $detail_count = null, ?int $limit = null, ?int $offset = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/explore', ['q' => $q, 'checkin' => $checkin, 'checkout' => $checkout, 'adults' => $adults, 'children' => $children, 'rooms' => $rooms, 'page' => $page, 'details' => $details, 'detail_count' => $detail_count, 'limit' => $limit, 'offset' => $offset, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
    }

    /**
     * One Booking.com property: name, description, postal address, guest review score and
     * count, main photo and, when stay dates are given, the lowest total price shown for
     * the stay (null without dates or when nothing is available).
     *
     * Each successful request uses 25 credits.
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
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function hotelByCountryAndSlug(string $country, string $slug, ?string $checkin = null, ?string $checkout = null, ?int $adults = null, ?int $rooms = null, ?string $undefined = null): array
    {
        return $this->get('/hotel/{country}/{slug}', ['country' => $country, 'slug' => $slug, 'checkin' => $checkin, 'checkout' => $checkout, 'adults' => $adults, 'rooms' => $rooms, undefined => $undefined]);
    }

    /**
     * Properties Booking.com lists for a destination, in Booking's own popularity order,
     * 25 per page, with star class, guest review score, distance from the centre and, when
     * stay dates are given, the total stay price. `total` is how many properties Booking
     * holds for the search.
     *
     * Each successful request uses 25 credits.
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
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function search(?string $location = null, ?string $checkin = null, ?string $checkout = null, ?int $adults = null, ?int $children = null, ?int $rooms = null, ?int $page = null, ?int $limit = null, ?int $offset = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/search', ['location' => $location, 'checkin' => $checkin, 'checkout' => $checkout, 'adults' => $adults, 'children' => $children, 'rooms' => $rooms, 'page' => $page, 'limit' => $limit, 'offset' => $offset, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
    }

    /**
     * Properties Booking.com holds inside a map area for given stay dates, as on the
     * site's "Show on map" view, 100 per page in Booking's popularity order. Each row has
     * name, hotel_id (country/slug, usable with /hotel), latitude, longitude,
     * property_type, stars, review score, label and count, the total price for the whole
     * stay (price_amount, currency), taxes_included, free_cancellation, photo URLs and a
     * property page url carrying the dates and guests. `total` is how many properties
     * Booking holds for the area.
     *
     * Each successful request uses 25 credits.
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
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function searchMap(?string $north = null, ?string $south = null, ?string $east = null, ?string $west = null, ?string $lat = null, ?string $lng = null, ?string $radius_km = null, ?string $checkin = null, ?string $checkout = null, ?int $adults = null, ?int $children = null, ?int $rooms = null, ?string $currency = null, ?int $page = null, ?string $undefined = null): array
    {
        return $this->get('/search-map', ['north' => $north, 'south' => $south, 'east' => $east, 'west' => $west, 'lat' => $lat, 'lng' => $lng, 'radius_km' => $radius_km, 'checkin' => $checkin, 'checkout' => $checkout, 'adults' => $adults, 'children' => $children, 'rooms' => $rooms, 'currency' => $currency, 'page' => $page, undefined => $undefined]);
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
