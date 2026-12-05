// Unofficial Booking.com API client for .NET.
// Not affiliated with Booking.com. Endpoint reference: https://maviapi.com/apis/booking

using System.Globalization;
using System.Net.Http.Headers;
using System.Text.Json;

namespace BookingSdk;

/// <summary>An error status answered by the API.</summary>
public class ApiError : Exception
{
    public int Status { get; }
    public string Code { get; }

    public ApiError(int status, string code, string message) : base($"{status} {code}: {message}")
    {
        Status = status;
        Code = code;
    }
}

public class BookingClient
{
    public const string DemoKey = "mvk_test_playground_5f3c1a8d";

    private readonly string _apiKey;
    private readonly string _baseUrl;
    private readonly HttpClient _http;

    /// <summary>
    /// With no apiKey it uses the MAVIAPI_API_KEY environment variable, then the
    /// shared demo key.
    /// </summary>
    public BookingClient(string? apiKey = null, string? baseUrl = null, HttpClient? http = null)
    {
        _apiKey = First(apiKey, Environment.GetEnvironmentVariable("MAVIAPI_API_KEY"), DemoKey);
        var root = First(baseUrl, Environment.GetEnvironmentVariable("MAVIAPI_BASE_URL"), "https://api.maviapi.com");
        _baseUrl = root.TrimEnd('/') + "/v1/sites/booking";
        _http = http ?? new HttpClient { Timeout = TimeSpan.FromSeconds(120) };
    }

    // A Booking.com destination search with full property details attached to the top
    // results.
    //
    // Same results and order as /search, 25 per page. detail is null for a result whose
    // details could not be fetched, and absent beyond the first detail_count results or
    // when details=false.
    //
    // Each successful request uses 25 credits.
    //
    // An answer is kept up to 6 hours and given again to the same request; `age` (or the
    // `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    // `max_age=0` to read the site now.
    //
    // Parameters:
    //   q (string): destination free text (city, region, landmark), e.g. "Rome"
    //   checkin (string): check-in date YYYY-MM-DD (pair with checkout; prices appear
    //     only with dates)
    //   checkout (string): check-out date YYYY-MM-DD
    //   adults (integer): number of adults
    //   children (integer): number of children (each taken as 10 years old)
    //   rooms (integer): number of rooms
    //   page (integer): result page, 1-based; page n holds results (n-1)*25+1 .. n*25
    //   details (boolean): true to enrich the top results with full property details
    //   detail_count (integer): how many top results to enrich, 1-5
    //   limit (integer): Rows in one page, 1 to 200 (default 50)
    //   offset (integer): Rows to skip before the page starts (default 0)
    //   fields (string): Row fields to keep in a list answer, comma separated (at most
    //     50). A dot reaches into an object, or into each object of an array (venue.city).
    //     A name no row has is a 400 that lists the fields a row has
    //   cursor (string): pagination.next_cursor of the previous page, sent with the same
    //     other params: the next page of the same stored copy of the list, so a walk never
    //     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    //     for other params is 400 invalid_cursor; a copy that is gone is 410
    //     cursor_expired (start again without cursor)
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> ExploreAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/explore", parameters, cancellationToken);

    // One Booking.com property with description, address, guest review score and main
    // photo.
    //
    // The lowest total stay price is given when stay dates are given; it is null without
    // dates or when nothing is available.
    //
    // Each successful request uses 25 credits.
    //
    // An answer is kept up to 6 hours and given again to the same request; `age` (or the
    // `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    // `max_age=0` to read the site now.
    //
    // Parameters:
    //   country (string, required): Booking country code, the part before "/" in a
    //     search result's hotel_id, e.g. "nl"
    //   slug (string, required): Booking property slug, the part after "/" in a search
    //     result's hotel_id, e.g. "hotelmaxadam"
    //   checkin (string): check-in date YYYY-MM-DD (pair with checkout)
    //   checkout (string): check-out date YYYY-MM-DD
    //   adults (integer): number of adults
    //   rooms (integer): number of rooms
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> HotelByCountryAndSlugAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/hotel/{country}/{slug}", parameters, cancellationToken, "country", "slug");

    // Properties Booking.com lists for a destination, in its popularity order, 25 per
    // page.
    //
    // When stay dates are given, each row carries the total stay price. total is how many
    // properties Booking holds for the search.
    //
    // Each successful request uses 25 credits.
    //
    // An answer is kept up to 6 hours and given again to the same request; `age` (or the
    // `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    // `max_age=0` to read the site now.
    //
    // Parameters:
    //   location (string): destination free text (city, region, landmark), e.g.
    //     "Amsterdam"
    //   checkin (string): check-in date YYYY-MM-DD (pair with checkout; prices appear
    //     only with dates)
    //   checkout (string): check-out date YYYY-MM-DD
    //   adults (integer): number of adults
    //   children (integer): number of children (each taken as 10 years old)
    //   rooms (integer): number of rooms
    //   page (integer): result page, 1-based; page n holds results (n-1)*25+1 .. n*25
    //   limit (integer): Rows in one page, 1 to 200 (default 50)
    //   offset (integer): Rows to skip before the page starts (default 0)
    //   fields (string): Row fields to keep in a list answer, comma separated (at most
    //     50). A dot reaches into an object, or into each object of an array (venue.city).
    //     A name no row has is a 400 that lists the fields a row has
    //   cursor (string): pagination.next_cursor of the previous page, sent with the same
    //     other params: the next page of the same stored copy of the list, so a walk never
    //     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    //     for other params is 400 invalid_cursor; a copy that is gone is 410
    //     cursor_expired (start again without cursor)
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> SearchAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/search", parameters, cancellationToken);

    // Properties Booking.com holds inside a map area for given stay dates, 100 per page in
    // Booking's popularity order.
    //
    // price_amount is the total for the whole stay. hotel_id (country/slug) works with
    // /hotel, and url carries the dates and guests. `total` is how many properties Booking
    // holds for the area.
    //
    // Each successful request uses 25 credits.
    //
    // An answer is kept up to 6 hours and given again to the same request; `age` (or the
    // `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    // `max_age=0` to read the site now.
    //
    // Parameters:
    //   north (string): northern edge of the box, decimal degrees latitude (WGS-84)
    //   south (string): southern edge of the box, decimal degrees latitude
    //   east (string): eastern edge of the box, decimal degrees longitude
    //   west (string): western edge of the box, decimal degrees longitude
    //   lat (string): centre latitude; with lng and radius_km it replaces the box by the
    //     square reaching radius_km from the centre in each direction (each row then has
    //     distance_km from the centre)
    //   lng (string): centre longitude
    //   radius_km (string): half the side of that square, in km (0.1-100)
    //   checkin (string): check-in date YYYY-MM-DD; defaults to 30 days from today
    //   checkout (string): check-out date YYYY-MM-DD; defaults to 2 nights after checkin
    //   adults (integer): number of adults
    //   children (integer): number of children (each taken as 10 years old)
    //   rooms (integer): number of rooms
    //   currency (string): ISO 4217 code for prices, e.g. "USD"; defaults to EUR
    //   page (integer): result page, 1-based; page n holds results (n-1)*100+1 .. n*100
    //   max_age (integer): Serve a stored answer only when it was read at most this many
    //     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    //     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    //     refresh=true. Any other value is 400 invalid_max_age
    public Task<JsonElement> SearchMapAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/search-map", parameters, cancellationToken);

    private static string First(params string?[] values) => values.First(value => !string.IsNullOrEmpty(value))!;

    private async Task<JsonElement> GetAsync(string path, IDictionary<string, object?> parameters, CancellationToken cancellationToken, params string[] required)
    {
        foreach (var name in required)
        {
            if (!parameters.TryGetValue(name, out var given) || given is null)
            {
                throw new ArgumentException($"Missing required parameter: {name}");
            }
        }
        var query = new List<string>();
        foreach (var (name, value) in parameters)
        {
            if (value is null)
            {
                continue;
            }
            var text = value switch
            {
                bool flag => flag ? "true" : "false",
                IFormattable number => number.ToString(null, CultureInfo.InvariantCulture),
                _ => value.ToString() ?? "",
            };
            var token = "{" + name + "}";
            if (path.Contains(token))
            {
                path = path.Replace(token, Uri.EscapeDataString(text));
            }
            else
            {
                query.Add(Uri.EscapeDataString(name) + "=" + Uri.EscapeDataString(text));
            }
        }
        var url = _baseUrl + path + (query.Count > 0 ? "?" + string.Join("&", query) : "");
        using var request = new HttpRequestMessage(HttpMethod.Get, url);
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", _apiKey);
        request.Headers.Accept.ParseAdd("application/json");
        request.Headers.UserAgent.ParseAdd("booking-unofficial-sdk/0.1.0 (csharp)");
        using var response = await _http.SendAsync(request, cancellationToken);
        var body = await response.Content.ReadAsStringAsync(cancellationToken);
        JsonElement? data = null;
        try
        {
            using var document = JsonDocument.Parse(body);
            data = document.RootElement.Clone();
        }
        catch (JsonException)
        {
        }
        if (response.IsSuccessStatusCode && data is JsonElement result)
        {
            return result;
        }
        string Field(string name, string fallback) =>
            data is { ValueKind: JsonValueKind.Object } detail && detail.TryGetProperty(name, out var field) && field.ValueKind == JsonValueKind.String
                ? field.GetString()!
                : fallback;
        throw new ApiError((int)response.StatusCode, Field("error", "http_error"), Field("message", body.Length > 200 ? body[..200] : body));
    }
}
