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
   */
  explore(params = {}) {
    return this.request("/explore", params, []);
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
   */
  hotelByCountryAndSlug(params) {
    return this.request("/hotel/{country}/{slug}", params, ["country", "slug"]);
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
   */
  search(params = {}) {
    return this.request("/search", params, []);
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
