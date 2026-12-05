export declare const DEMO_KEY: string;

export interface ClientOptions {
  /** Your maviapi API key. Default: the MAVIAPI_API_KEY environment variable, then the shared demo key. */
  apiKey?: string;
  baseUrl?: string;
  /** Milliseconds. Default 120000. */
  timeout?: number;
  fetch?: typeof fetch;
}

/** An error status answered by the API. */
export declare class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string);
}

export interface ExploreParams {
  /**
   * destination free text (city, region, landmark), e.g. "Rome"
   */
  "q"?: string;
  /**
   * check-in date YYYY-MM-DD (pair with checkout; prices appear only with dates)
   */
  "checkin"?: string;
  /**
   * check-out date YYYY-MM-DD
   */
  "checkout"?: string;
  /**
   * number of adults
   */
  "adults"?: number;
  /**
   * number of children (each taken as 10 years old)
   */
  "children"?: number;
  /**
   * number of rooms
   */
  "rooms"?: number;
  /**
   * result page, 1-based; page n holds results (n-1)*25+1 .. n*25
   */
  "page"?: number;
  /**
   * true to enrich the top results with full property details
   */
  "details"?: boolean;
  /**
   * how many top results to enrich, 1-5
   */
  "detail_count"?: number;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  /**
   * Row fields to keep in a list answer, comma separated (at most 50). A dot reaches
   * into an object, or into each object of an array (venue.city). A name no row has is a
   * 400 that lists the fields a row has
   */
  "fields"?: string;
  /**
   * pagination.next_cursor of the previous page, sent with the same other params: the
   * next page of the same stored copy of the list, so a walk never skips or repeats a
   * row when the cache refreshes or the site reorders. A cursor for other params is 400
   * invalid_cursor; a copy that is gone is 410 cursor_expired (start again without
   * cursor)
   */
  "cursor"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface HotelByCountryAndSlugParams {
  /**
   * Booking country code, the part before "/" in a search result's hotel_id, e.g. "nl"
   */
  "country": string;
  /**
   * Booking property slug, the part after "/" in a search result's hotel_id, e.g.
   * "hotelmaxadam"
   */
  "slug": string;
  /**
   * check-in date YYYY-MM-DD (pair with checkout)
   */
  "checkin"?: string;
  /**
   * check-out date YYYY-MM-DD
   */
  "checkout"?: string;
  /**
   * number of adults
   */
  "adults"?: number;
  /**
   * number of rooms
   */
  "rooms"?: number;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface SearchParams {
  /**
   * destination free text (city, region, landmark), e.g. "Amsterdam"
   */
  "location"?: string;
  /**
   * check-in date YYYY-MM-DD (pair with checkout; prices appear only with dates)
   */
  "checkin"?: string;
  /**
   * check-out date YYYY-MM-DD
   */
  "checkout"?: string;
  /**
   * number of adults
   */
  "adults"?: number;
  /**
   * number of children (each taken as 10 years old)
   */
  "children"?: number;
  /**
   * number of rooms
   */
  "rooms"?: number;
  /**
   * result page, 1-based; page n holds results (n-1)*25+1 .. n*25
   */
  "page"?: number;
  /**
   * Rows in one page, 1 to 200 (default 50)
   */
  "limit"?: number;
  /**
   * Rows to skip before the page starts (default 0)
   */
  "offset"?: number;
  /**
   * Row fields to keep in a list answer, comma separated (at most 50). A dot reaches
   * into an object, or into each object of an array (venue.city). A name no row has is a
   * 400 that lists the fields a row has
   */
  "fields"?: string;
  /**
   * pagination.next_cursor of the previous page, sent with the same other params: the
   * next page of the same stored copy of the list, so a walk never skips or repeats a
   * row when the cache refreshes or the site reorders. A cursor for other params is 400
   * invalid_cursor; a copy that is gone is 410 cursor_expired (start again without
   * cursor)
   */
  "cursor"?: string;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export interface SearchMapParams {
  /**
   * northern edge of the box, decimal degrees latitude (WGS-84)
   */
  "north"?: string;
  /**
   * southern edge of the box, decimal degrees latitude
   */
  "south"?: string;
  /**
   * eastern edge of the box, decimal degrees longitude
   */
  "east"?: string;
  /**
   * western edge of the box, decimal degrees longitude
   */
  "west"?: string;
  /**
   * centre latitude; with lng and radius_km it replaces the box by the square reaching
   * radius_km from the centre in each direction (each row then has distance_km from the
   * centre)
   */
  "lat"?: string;
  /**
   * centre longitude
   */
  "lng"?: string;
  /**
   * half the side of that square, in km (0.1-100)
   */
  "radius_km"?: string;
  /**
   * check-in date YYYY-MM-DD; defaults to 30 days from today
   */
  "checkin"?: string;
  /**
   * check-out date YYYY-MM-DD; defaults to 2 nights after checkin
   */
  "checkout"?: string;
  /**
   * number of adults
   */
  "adults"?: number;
  /**
   * number of children (each taken as 10 years old)
   */
  "children"?: number;
  /**
   * number of rooms
   */
  "rooms"?: number;
  /**
   * ISO 4217 code for prices, e.g. "USD"; defaults to EUR
   */
  "currency"?: string;
  /**
   * result page, 1-based; page n holds results (n-1)*100+1 .. n*100
   */
  "page"?: number;
  /**
   * Serve a stored answer only when it was read at most this many seconds ago (0 to
   * 86400); older, the site is read again. Without it a stored answer is served up to
   * the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value
   * is 400 invalid_max_age
   */
  "max_age"?: number;
}

export declare class BookingClient {
  constructor(options?: ClientOptions);
  request(path: string, params?: Record<string, unknown>, required?: string[]): Promise<Record<string, any>>;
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
  explore(params?: ExploreParams): Promise<Record<string, any>>;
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
  hotelByCountryAndSlug(params: HotelByCountryAndSlugParams): Promise<Record<string, any>>;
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
  search(params?: SearchParams): Promise<Record<string, any>>;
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
  searchMap(params?: SearchMapParams): Promise<Record<string, any>>;
}
