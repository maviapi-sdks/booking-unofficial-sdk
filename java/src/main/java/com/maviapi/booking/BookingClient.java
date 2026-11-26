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
     * Trip-planner combo: search a destination and enrich the top results with full
     * property details in one call.
     *
     * Each successful request uses 10 credits.
     *
     * Parameters:
     *   q (string, required): Destination free-text (alias location/ss)
     *   checkin (string)
     *   checkout (string)
     *   adults (integer)
     *   children (integer)
     *   rooms (integer)
     *   page (integer)
     *   details (boolean): Enrich the top results with full property details. One of:
     *     true, false
     *   detail_count (integer): How many top results to enrich (1-5)
     *   limit (integer)
     *   offset (integer)
     *   refresh (boolean)
     *   undefined (string)
     *   undefined (string)
     *   undefined (string)
     */
    public String explore(Map<String, Object> params) {
        return get("/explore", params, "q");
    }

    /**
     * Fetch a single property's details: name, description, address, review score and stay
     * price.
     *
     * Each successful request uses 10 credits.
     *
     * Parameters:
     *   country (string, required): Booking country code from a search result's hotel_id
     *     (path param)
     *   slug (string, required): Booking property slug from a search result's hotel_id
     *     (path param)
     *   checkin (string): Check-in date YYYY-MM-DD
     *   checkout (string): Check-out date YYYY-MM-DD
     *   adults (integer)
     *   rooms (integer)
     *   refresh (boolean)
     *   undefined (string)
     */
    public String hotelByCountryAndSlug(Map<String, Object> params) {
        return get("/hotel/{country}/{slug}", params, "country", "slug");
    }

    /**
     * Search accommodations by location and optional stay dates; returns properties with
     * price, star class, review score and distance.
     *
     * Each successful request uses 10 credits.
     *
     * Parameters:
     *   location (string, required): Destination free-text (city, region, landmark).
     *     Alias: ss, q
     *   checkin (string): Check-in date YYYY-MM-DD (pair with checkout; pricing only
     *     appears with dates)
     *   checkout (string): Check-out date YYYY-MM-DD
     *   adults (integer): Number of adults
     *   children (integer): Number of children (default age 10 each)
     *   rooms (integer): Number of rooms
     *   page (integer): Source result page (1-based; each page ~25 properties, maps to
     *     Booking offset (page-1)*25)
     *   limit (integer): Max items to return from the page
     *   offset (integer): Offset within the returned page
     *   refresh (boolean): Bypass and repopulate the cache
     *   undefined (string)
     *   undefined (string)
     *   undefined (string)
     */
    public String search(Map<String, Object> params) {
        return get("/search", params, "location");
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
