// Unofficial Booking.com API client for Java 11+.
// Not affiliated with Booking.com. Endpoint reference: https://maviapi.com/apis/booking

package com.maviapi.booking;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Map;

/** Booking.com API client. Every method returns the response body: a JSON document. */
public class BookingClient {
    public static final String DEMO_KEY = "mvk_test_playground_5f3c1a8d";

    /** An error status answered by the API. Its body is a JSON object with "error" and "message". */
    public static class ApiError extends RuntimeException {
        private final int status;
        private final String body;

        public ApiError(int status, String body) {
            super(status + ": " + body);
            this.status = status;
            this.body = body;
        }

        public int getStatus() {
            return status;
        }

        public String getBody() {
            return body;
        }
    }

    private final String apiKey;
    private final String baseUrl;
    private final HttpClient http = HttpClient.newHttpClient();

    /** Uses the MAVIAPI_API_KEY environment variable, then the shared demo key. */
    public BookingClient() {
        this(null, null);
    }

    public BookingClient(String apiKey) {
        this(apiKey, null);
    }

    public BookingClient(String apiKey, String baseUrl) {
        this.apiKey = first(apiKey, System.getenv("MAVIAPI_API_KEY"), DEMO_KEY);
        String root = first(baseUrl, System.getenv("MAVIAPI_BASE_URL"), "https://api.maviapi.com");
        while (root.endsWith("/")) {
            root = root.substring(0, root.length() - 1);
        }
        this.baseUrl = root + "/v1/sites/booking";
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
     *   q (string): destination free text (city, region, landmark), e.g. "Rome"
     *   checkin (string): check-in date YYYY-MM-DD (pair with checkout; prices appear
     *     only with dates)
     *   checkout (string): check-out date YYYY-MM-DD
     *   adults (integer): number of adults
     *   children (integer): number of children (each taken as 10 years old)
     *   rooms (integer): number of rooms
     *   page (integer): result page, 1-based; page n holds results (n-1)*25+1 .. n*25
     *   details (boolean): true to enrich the top results with full property details
     *   detail_count (integer): how many top results to enrich, 1-5
     *   limit (integer): Rows in one page, 1 to 200 (default 50)
     *   offset (integer): Rows to skip before the page starts (default 0)
     *   fields (string): Row fields to keep in a list answer, comma separated (at most
     *     50). A dot reaches into an object, or into each object of an array (venue.city).
     *     A name no row has is a 400 that lists the fields a row has
     *   cursor (string): pagination.next_cursor of the previous page, sent with the same
     *     other params: the next page of the same stored copy of the list, so a walk never
     *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
     *     for other params is 400 invalid_cursor; a copy that is gone is 410
     *     cursor_expired (start again without cursor)
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String explore(Map<String, Object> params) {
        return get("/explore", params);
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
     *   country (string, required): Booking country code, the part before "/" in a
     *     search result's hotel_id, e.g. "nl"
     *   slug (string, required): Booking property slug, the part after "/" in a search
     *     result's hotel_id, e.g. "hotelmaxadam"
     *   checkin (string): check-in date YYYY-MM-DD (pair with checkout)
     *   checkout (string): check-out date YYYY-MM-DD
     *   adults (integer): number of adults
     *   rooms (integer): number of rooms
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String hotelByCountryAndSlug(Map<String, Object> params) {
        return get("/hotel/{country}/{slug}", params, "country", "slug");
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
     *   location (string): destination free text (city, region, landmark), e.g.
     *     "Amsterdam"
     *   checkin (string): check-in date YYYY-MM-DD (pair with checkout; prices appear
     *     only with dates)
     *   checkout (string): check-out date YYYY-MM-DD
     *   adults (integer): number of adults
     *   children (integer): number of children (each taken as 10 years old)
     *   rooms (integer): number of rooms
     *   page (integer): result page, 1-based; page n holds results (n-1)*25+1 .. n*25
     *   limit (integer): Rows in one page, 1 to 200 (default 50)
     *   offset (integer): Rows to skip before the page starts (default 0)
     *   fields (string): Row fields to keep in a list answer, comma separated (at most
     *     50). A dot reaches into an object, or into each object of an array (venue.city).
     *     A name no row has is a 400 that lists the fields a row has
     *   cursor (string): pagination.next_cursor of the previous page, sent with the same
     *     other params: the next page of the same stored copy of the list, so a walk never
     *     skips or repeats a row when the cache refreshes or the site reorders. A cursor
     *     for other params is 400 invalid_cursor; a copy that is gone is 410
     *     cursor_expired (start again without cursor)
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String search(Map<String, Object> params) {
        return get("/search", params);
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
     *   north (string): northern edge of the box, decimal degrees latitude (WGS-84)
     *   south (string): southern edge of the box, decimal degrees latitude
     *   east (string): eastern edge of the box, decimal degrees longitude
     *   west (string): western edge of the box, decimal degrees longitude
     *   lat (string): centre latitude; with lng and radius_km it replaces the box by the
     *     square reaching radius_km from the centre in each direction (each row then has
     *     distance_km from the centre)
     *   lng (string): centre longitude
     *   radius_km (string): half the side of that square, in km (0.1-100)
     *   checkin (string): check-in date YYYY-MM-DD; defaults to 30 days from today
     *   checkout (string): check-out date YYYY-MM-DD; defaults to 2 nights after checkin
     *   adults (integer): number of adults
     *   children (integer): number of children (each taken as 10 years old)
     *   rooms (integer): number of rooms
     *   currency (string): ISO 4217 code for prices, e.g. "USD"; defaults to EUR
     *   page (integer): result page, 1-based; page n holds results (n-1)*100+1 .. n*100
     *   max_age (integer): Serve a stored answer only when it was read at most this many
     *     seconds ago (0 to 86400); older, the site is read again. Without it a stored
     *     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
     *     refresh=true. Any other value is 400 invalid_max_age
     */
    public String searchMap(Map<String, Object> params) {
        return get("/search-map", params);
    }

    private static String first(String... values) {
        for (String value : values) {
            if (value != null && !value.isEmpty()) {
                return value;
            }
        }
        return "";
    }

    private String get(String path, Map<String, Object> params, String... required) {
        for (String name : required) {
            if (params.get(name) == null) {
                throw new IllegalArgumentException("Missing required parameter: " + name);
            }
        }
        StringBuilder query = new StringBuilder();
        for (Map.Entry<String, Object> entry : params.entrySet()) {
            if (entry.getValue() == null) {
                continue;
            }
            String token = "{" + entry.getKey() + "}";
            String text = URLEncoder.encode(String.valueOf(entry.getValue()), StandardCharsets.UTF_8);
            if (path.contains(token)) {
                path = path.replace(token, text.replace("+", "%20"));
            } else {
                query.append(query.length() == 0 ? "?" : "&")
                    .append(URLEncoder.encode(entry.getKey(), StandardCharsets.UTF_8))
                    .append("=")
                    .append(text);
            }
        }
        HttpRequest request = HttpRequest.newBuilder(URI.create(baseUrl + path + query))
            .timeout(Duration.ofSeconds(120))
            .header("Authorization", "Bearer " + apiKey)
            .header("Accept", "application/json")
            .header("User-Agent", "booking-unofficial-sdk/0.1.0 (java)")
            .GET()
            .build();
        try {
            HttpResponse<String> response = http.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() >= 400) {
                throw new ApiError(response.statusCode(), response.body());
            }
            return response.body();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException(e);
        }
    }
}
