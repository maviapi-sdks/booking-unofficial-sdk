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

    // Trip-planner combo: search a destination and enrich the top results with full
    // property details in one call.
    //
    // Each successful request uses 10 credits.
    //
    // Parameters:
    //   q (string, required): Destination free-text (alias location/ss)
    //   checkin (string)
    //   checkout (string)
    //   adults (integer)
    //   children (integer)
    //   rooms (integer)
    //   page (integer)
    //   details (boolean): Enrich the top results with full property details. One of:
    //     true, false
    //   detail_count (integer): How many top results to enrich (1-5)
    //   limit (integer)
    //   offset (integer)
    //   refresh (boolean)
    //   undefined (string)
    //   undefined (string)
    //   undefined (string)
    public Task<JsonElement> ExploreAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/explore", parameters, cancellationToken, "q");

    // Fetch a single property's details: name, description, address, review score and stay
    // price.
    //
    // Each successful request uses 10 credits.
    //
    // Parameters:
    //   country (string, required): Booking country code from a search result's hotel_id
    //     (path param)
    //   slug (string, required): Booking property slug from a search result's hotel_id
    //     (path param)
    //   checkin (string): Check-in date YYYY-MM-DD
    //   checkout (string): Check-out date YYYY-MM-DD
    //   adults (integer)
    //   rooms (integer)
    //   refresh (boolean)
    //   undefined (string)
    public Task<JsonElement> HotelByCountryAndSlugAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/hotel/{country}/{slug}", parameters, cancellationToken, "country", "slug");

    // Search accommodations by location and optional stay dates; returns properties with
    // price, star class, review score and distance.
    //
    // Each successful request uses 10 credits.
    //
    // Parameters:
    //   location (string, required): Destination free-text (city, region, landmark).
    //     Alias: ss, q
    //   checkin (string): Check-in date YYYY-MM-DD (pair with checkout; pricing only
    //     appears with dates)
    //   checkout (string): Check-out date YYYY-MM-DD
    //   adults (integer): Number of adults
    //   children (integer): Number of children (default age 10 each)
    //   rooms (integer): Number of rooms
    //   page (integer): Source result page (1-based; each page ~25 properties, maps to
    //     Booking offset (page-1)*25)
    //   limit (integer): Max items to return from the page
    //   offset (integer): Offset within the returned page
    //   refresh (boolean): Bypass and repopulate the cache
    //   undefined (string)
    //   undefined (string)
    //   undefined (string)
    public Task<JsonElement> SearchAsync(IDictionary<string, object?> parameters, CancellationToken cancellationToken = default) =>
        GetAsync("/search", parameters, cancellationToken, "location");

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
