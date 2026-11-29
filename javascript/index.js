// Unofficial Booking.com API client for JavaScript and TypeScript.
// Not affiliated with Booking.com. Endpoint reference: https://maviapi.com/apis/booking

export const DEMO_KEY = "mvk_test_playground_5f3c1a8d";

/** An error status answered by the API. */
export class ApiError extends Error {
  constructor(status, code, message) {
    super(`${status} ${code}: ${message}`);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export class BookingClient {
  /**
   * With no apiKey it uses the MAVIAPI_API_KEY environment variable, then the
   * shared demo key.
   */
  constructor({ apiKey, baseUrl, timeout = 120_000, fetch: fetcher } = {}) {
    const env = globalThis.process?.env ?? {};
    this.apiKey = apiKey || env.MAVIAPI_API_KEY || DEMO_KEY;
    let root = baseUrl || env.MAVIAPI_BASE_URL || "https://api.maviapi.com";
    while (root.endsWith("/")) root = root.slice(0, -1);
    this.baseUrl = root + "/v1/sites/booking";
    this.timeout = timeout;
    this.fetch = fetcher ?? ((...args) => globalThis.fetch(...args));
  }

  /**
   * Search a destination (same results as /search, 25 per page in Booking's popularity
   * order) and attach full property details (description, address, rating scale, large
   * photo, stay price) as `detail` to the top results. `detail` is null for a result
   * whose details could not be fetched and absent beyond the first detail_count results
   * or when details=false.
   *
   * Each successful request uses 25 credits.
   */
  explore(params = {}) {
    return this.request("/explore", params, []);
  }

  /**
   * One Booking.com property: name, description, postal address, guest review score and
   * count, main photo and, when stay dates are given, the lowest total price shown for
   * the stay (null without dates or when nothing is available).
   *
   * Each successful request uses 25 credits.
   */
  hotelByCountryAndSlug(params) {
    return this.request("/hotel/{country}/{slug}", params, ["country", "slug"]);
  }

  /**
   * Properties Booking.com lists for a destination, in Booking's own popularity order,
   * 25 per page, with star class, guest review score, distance from the centre and, when
   * stay dates are given, the total stay price. `total` is how many properties Booking
   * holds for the search.
   *
   * Each successful request uses 25 credits.
   */
  search(params = {}) {
    return this.request("/search", params, []);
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
   */
  searchMap(params = {}) {
    return this.request("/search-map", params, []);
  }

  /** GET one endpoint path. Parameters named in the path go there, the rest in the query. */
  async request(path, params = {}, required = []) {
    for (const name of required) {
      if (params[name] == null) throw new TypeError(`Missing required parameter: ${name}`);
    }
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(params)) {
      if (value == null) continue;
      const token = `{${name}}`;
      if (path.includes(token)) path = path.replace(token, encodeURIComponent(String(value)));
      else query.set(name, String(value));
    }
    const search = query.toString();
    const response = await this.fetch(this.baseUrl + path + (search ? `?${search}` : ""), {
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        Accept: "application/json",
        "User-Agent": "booking-unofficial-sdk/0.1.0 (javascript)",
      },
      signal: AbortSignal.timeout(this.timeout),
    });
    const text = await response.text();
    let body = null;
    try {
      body = JSON.parse(text);
    } catch {}
    if (!response.ok) {
      throw new ApiError(response.status, body?.error ?? "http_error", body?.message ?? text.slice(0, 200));
    }
    return body;
  }
}
