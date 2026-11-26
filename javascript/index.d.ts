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
   * Destination free-text (alias location/ss)
   */
  "q": string;
  "checkin"?: string;
  "checkout"?: string;
  "adults"?: number;
  "children"?: number;
  "rooms"?: number;
  "page"?: number;
  /**
   * Enrich the top results with full property details. One of: true, false
   */
  "details"?: boolean;
  /**
   * How many top results to enrich (1-5)
   */
  "detail_count"?: number;
  "limit"?: number;
  "offset"?: number;
  "refresh"?: boolean;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export interface HotelByCountryAndSlugParams {
  /**
   * Booking country code from a search result's hotel_id (path param)
   */
  "country": string;
  /**
   * Booking property slug from a search result's hotel_id (path param)
   */
  "slug": string;
  /**
   * Check-in date YYYY-MM-DD
   */
  "checkin"?: string;
  /**
   * Check-out date YYYY-MM-DD
   */
  "checkout"?: string;
  "adults"?: number;
  "rooms"?: number;
  "refresh"?: boolean;
  undefined?: string;
}

export interface SearchParams {
  /**
   * Destination free-text (city, region, landmark). Alias: ss, q
   */
  "location": string;
  /**
   * Check-in date YYYY-MM-DD (pair with checkout; pricing only appears with dates)
   */
  "checkin"?: string;
  /**
   * Check-out date YYYY-MM-DD
   */
  "checkout"?: string;
  /**
   * Number of adults
   */
  "adults"?: number;
  /**
   * Number of children (default age 10 each)
   */
  "children"?: number;
  /**
   * Number of rooms
   */
  "rooms"?: number;
  /**
   * Source result page (1-based; each page ~25 properties, maps to Booking offset
   * (page-1)*25)
   */
  "page"?: number;
  /**
   * Max items to return from the page
   */
  "limit"?: number;
  /**
   * Offset within the returned page
   */
  "offset"?: number;
  /**
   * Bypass and repopulate the cache
   */
  "refresh"?: boolean;
  undefined?: string;
  undefined?: string;
  undefined?: string;
}

export declare class BookingClient {
  constructor(options?: ClientOptions);
  request(path: string, params?: Record<string, unknown>, required?: string[]): Promise<Record<string, any>>;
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
  explore(params: ExploreParams): Promise<Record<string, any>>;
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
  hotelByCountryAndSlug(params: HotelByCountryAndSlugParams): Promise<Record<string, any>>;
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
  search(params: SearchParams): Promise<Record<string, any>>;
}
