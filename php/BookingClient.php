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
     * Trip-planner combo: search a destination and enrich the top results with full
     * property details in one call.
     *
     * Each successful request uses 10 credits.
     *
     * Parameters:
     *   $q (string, required): Destination free-text (alias location/ss)
     *   $checkin (string)
     *   $checkout (string)
     *   $adults (integer)
     *   $children (integer)
     *   $rooms (integer)
     *   $page (integer)
     *   $details (boolean): Enrich the top results with full property details. One of:
     *     true, false
     *   $detail_count (integer): How many top results to enrich (1-5)
     *   $limit (integer)
     *   $offset (integer)
     *   $refresh (boolean)
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function explore(string $q, ?string $checkin = null, ?string $checkout = null, ?int $adults = null, ?int $children = null, ?int $rooms = null, ?int $page = null, ?bool $details = null, ?int $detail_count = null, ?int $limit = null, ?int $offset = null, ?bool $refresh = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/explore', ['q' => $q, 'checkin' => $checkin, 'checkout' => $checkout, 'adults' => $adults, 'children' => $children, 'rooms' => $rooms, 'page' => $page, 'details' => $details, 'detail_count' => $detail_count, 'limit' => $limit, 'offset' => $offset, 'refresh' => $refresh, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
    }

    /**
     * Fetch a single property's details: name, description, address, review score and stay
     * price.
     *
     * Each successful request uses 10 credits.
     *
     * Parameters:
     *   $country (string, required): Booking country code from a search result's
     *     hotel_id (path param)
     *   $slug (string, required): Booking property slug from a search result's hotel_id
     *     (path param)
     *   $checkin (string): Check-in date YYYY-MM-DD
     *   $checkout (string): Check-out date YYYY-MM-DD
     *   $adults (integer)
     *   $rooms (integer)
     *   $refresh (boolean)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function hotelByCountryAndSlug(string $country, string $slug, ?string $checkin = null, ?string $checkout = null, ?int $adults = null, ?int $rooms = null, ?bool $refresh = null, ?string $undefined = null): array
    {
        return $this->get('/hotel/{country}/{slug}', ['country' => $country, 'slug' => $slug, 'checkin' => $checkin, 'checkout' => $checkout, 'adults' => $adults, 'rooms' => $rooms, 'refresh' => $refresh, undefined => $undefined]);
    }

    /**
     * Search accommodations by location and optional stay dates; returns properties with
     * price, star class, review score and distance.
     *
     * Each successful request uses 10 credits.
     *
     * Parameters:
     *   $location (string, required): Destination free-text (city, region, landmark).
     *     Alias: ss, q
     *   $checkin (string): Check-in date YYYY-MM-DD (pair with checkout; pricing only
     *     appears with dates)
     *   $checkout (string): Check-out date YYYY-MM-DD
     *   $adults (integer): Number of adults
     *   $children (integer): Number of children (default age 10 each)
     *   $rooms (integer): Number of rooms
     *   $page (integer): Source result page (1-based; each page ~25 properties, maps to
     *     Booking offset (page-1)*25)
     *   $limit (integer): Max items to return from the page
     *   $offset (integer): Offset within the returned page
     *   $refresh (boolean): Bypass and repopulate the cache
     *   $undefined (string)
     *   $undefined (string)
     *   $undefined (string)
     *
     * @return array<string, mixed>
     */
    public function search(string $location, ?string $checkin = null, ?string $checkout = null, ?int $adults = null, ?int $children = null, ?int $rooms = null, ?int $page = null, ?int $limit = null, ?int $offset = null, ?bool $refresh = null, ?string $undefined = null, ?string $undefined = null, ?string $undefined = null): array
    {
        return $this->get('/search', ['location' => $location, 'checkin' => $checkin, 'checkout' => $checkout, 'adults' => $adults, 'children' => $children, 'rooms' => $rooms, 'page' => $page, 'limit' => $limit, 'offset' => $offset, 'refresh' => $refresh, undefined => $undefined, undefined => $undefined, undefined => $undefined]);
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
