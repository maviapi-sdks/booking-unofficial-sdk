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
}
