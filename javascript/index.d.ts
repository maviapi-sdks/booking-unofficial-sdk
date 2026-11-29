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
  undefined?: string;
  undefined?: string;
  undefined?: string;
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
  undefined?: string;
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
  undefined?: string;
  undefined?: string;
  undefined?: string;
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
  undefined?: string;
}

export declare class BookingClient {
  constructor(options?: ClientOptions);
  request(path: string, params?: Record<string, unknown>, required?: string[]): Promise<Record<string, any>>;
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
   *   undefined (string)
   *   undefined (string)
   *   undefined (string)
   */
  explore(params?: ExploreParams): Promise<Record<string, any>>;
  /**
   * One Booking.com property: name, description, postal address, guest review score and
   * count, main photo and, when stay dates are given, the lowest total price shown for
   * the stay (null without dates or when nothing is available).
   *
   * Each successful request uses 25 credits.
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
   *   undefined (string)
   */
  hotelByCountryAndSlug(params: HotelByCountryAndSlugParams): Promise<Record<string, any>>;
  /**
   * Properties Booking.com lists for a destination, in Booking's own popularity order,
   * 25 per page, with star class, guest review score, distance from the centre and, when
   * stay dates are given, the total stay price. `total` is how many properties Booking
   * holds for the search.
   *
   * Each successful request uses 25 credits.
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
   *   undefined (string)
   *   undefined (string)
   *   undefined (string)
   */
  search(params?: SearchParams): Promise<Record<string, any>>;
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
   *   undefined (string)
   */
  searchMap(params?: SearchMapParams): Promise<Record<string, any>>;
}
