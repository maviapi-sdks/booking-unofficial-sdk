// Package booking is an unofficial Booking.com API client.
//
// Search Booking.com accommodations by location and stay dates, view property details,
// pricing and review scores.
//
// Not affiliated with Booking.com. Endpoint reference: https://maviapi.com/apis/booking
package booking

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"strings"
	"time"
)

const (
	Version = "0.1.0"
	// DemoKey is the shared demo key a client uses when it is given no key.
	DemoKey = "mvk_test_playground_5f3c1a8d"
)

// Params are an endpoint's parameters by name. Those named in the endpoint's
// path go there, the rest in the query string.
type Params map[string]any

// Error is an error status answered by the API.
type Error struct {
	Status  int
	Code    string
	Message string
}

func (e *Error) Error() string { return fmt.Sprintf("%d %s: %s", e.Status, e.Code, e.Message) }

// Client calls the Booking.com API. Its fields may be changed after New.
type Client struct {
	APIKey     string
	BaseURL    string
	HTTPClient *http.Client
}

// New returns a client. With an empty apiKey it uses the MAVIAPI_API_KEY
// environment variable, then the shared demo key.
func New(apiKey string) *Client {
	if apiKey == "" {
		apiKey = os.Getenv("MAVIAPI_API_KEY")
	}
	if apiKey == "" {
		apiKey = DemoKey
	}
	root := os.Getenv("MAVIAPI_BASE_URL")
	if root == "" {
		root = "https://api.maviapi.com"
	}
	return &Client{
		APIKey:     apiKey,
		BaseURL:    strings.TrimRight(root, "/") + "/v1/sites/booking",
		HTTPClient: &http.Client{Timeout: 120 * time.Second},
	}
}

// Explore: A Booking.com destination search with full property details attached to the top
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
//
//   - q (string): destination free text (city, region, landmark), e.g. "Rome"
//   - checkin (string): check-in date YYYY-MM-DD (pair with checkout; prices appear
//     only with dates)
//   - checkout (string): check-out date YYYY-MM-DD
//   - adults (integer): number of adults
//   - children (integer): number of children (each taken as 10 years old)
//   - rooms (integer): number of rooms
//   - page (integer): result page, 1-based; page n holds results (n-1)*25+1 .. n*25
//   - details (boolean): true to enrich the top results with full property details
//   - detail_count (integer): how many top results to enrich, 1-5
//   - limit (integer): Rows in one page, 1 to 200 (default 50)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - fields (string): Row fields to keep in a list answer, comma separated (at most
//     50). A dot reaches into an object, or into each object of an array (venue.city).
//     A name no row has is a 400 that lists the fields a row has
//   - cursor (string): pagination.next_cursor of the previous page, sent with the same
//     other params: the next page of the same stored copy of the list, so a walk never
//     skips or repeats a row when the cache refreshes or the site reorders. A cursor
//     for other params is 400 invalid_cursor; a copy that is gone is 410
//     cursor_expired (start again without cursor)
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) Explore(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/explore", params)
}

// HotelByCountryAndSlug: One Booking.com property with description, address, guest review score and main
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
//
//   - country (string, required): Booking country code, the part before "/" in a
//     search result's hotel_id, e.g. "nl"
//   - slug (string, required): Booking property slug, the part after "/" in a search
//     result's hotel_id, e.g. "hotelmaxadam"
//   - checkin (string): check-in date YYYY-MM-DD (pair with checkout)
//   - checkout (string): check-out date YYYY-MM-DD
//   - adults (integer): number of adults
//   - rooms (integer): number of rooms
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) HotelByCountryAndSlug(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/hotel/{country}/{slug}", params, "country", "slug")
}

// Search: Properties Booking.com lists for a destination, in its popularity order, 25 per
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
//
//   - location (string): destination free text (city, region, landmark), e.g.
//     "Amsterdam"
//   - checkin (string): check-in date YYYY-MM-DD (pair with checkout; prices appear
//     only with dates)
//   - checkout (string): check-out date YYYY-MM-DD
//   - adults (integer): number of adults
//   - children (integer): number of children (each taken as 10 years old)
//   - rooms (integer): number of rooms
//   - page (integer): result page, 1-based; page n holds results (n-1)*25+1 .. n*25
//   - limit (integer): Rows in one page, 1 to 200 (default 50)
//   - offset (integer): Rows to skip before the page starts (default 0)
//   - fields (string): Row fields to keep in a list answer, comma separated (at most
//     50). A dot reaches into an object, or into each object of an array (venue.city).
//     A name no row has is a 400 that lists the fields a row has
//   - cursor (string): pagination.next_cursor of the previous page, sent with the same
//     other params: the next page of the same stored copy of the list, so a walk never
//     skips or repeats a row when the cache refreshes or the site reorders. A cursor
//     for other params is 400 invalid_cursor; a copy that is gone is 410
//     cursor_expired (start again without cursor)
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) Search(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/search", params)
}

// SearchMap: Properties Booking.com holds inside a map area for given stay dates, 100 per page in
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
//
//   - north (string): northern edge of the box, decimal degrees latitude (WGS-84)
//   - south (string): southern edge of the box, decimal degrees latitude
//   - east (string): eastern edge of the box, decimal degrees longitude
//   - west (string): western edge of the box, decimal degrees longitude
//   - lat (string): centre latitude; with lng and radius_km it replaces the box by the
//     square reaching radius_km from the centre in each direction (each row then has
//     distance_km from the centre)
//   - lng (string): centre longitude
//   - radius_km (string): half the side of that square, in km (0.1-100)
//   - checkin (string): check-in date YYYY-MM-DD; defaults to 30 days from today
//   - checkout (string): check-out date YYYY-MM-DD; defaults to 2 nights after checkin
//   - adults (integer): number of adults
//   - children (integer): number of children (each taken as 10 years old)
//   - rooms (integer): number of rooms
//   - currency (string): ISO 4217 code for prices, e.g. "USD"; defaults to EUR
//   - page (integer): result page, 1-based; page n holds results (n-1)*100+1 .. n*100
//   - max_age (integer): Serve a stored answer only when it was read at most this many
//     seconds ago (0 to 86400); older, the site is read again. Without it a stored
//     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
//     refresh=true. Any other value is 400 invalid_max_age
func (c *Client) SearchMap(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/search-map", params)
}

func (c *Client) get(ctx context.Context, path string, params Params, required ...string) (json.RawMessage, error) {
	for _, name := range required {
		if params[name] == nil {
			return nil, fmt.Errorf("missing required parameter: %s", name)
		}
	}
	query := url.Values{}
	for name, value := range params {
		if value == nil {
			continue
		}
		text := fmt.Sprint(value)
		if token := "{" + name + "}"; strings.Contains(path, token) {
			path = strings.ReplaceAll(path, token, url.PathEscape(text))
		} else {
			query.Set(name, text)
		}
	}
	target := c.BaseURL + path
	if len(query) > 0 {
		target += "?" + query.Encode()
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, target, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+c.APIKey)
	req.Header.Set("Accept", "application/json")
	req.Header.Set("User-Agent", "booking-unofficial-sdk/0.1.0 (go)")
	res, err := c.HTTPClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	body, err := io.ReadAll(res.Body)
	if err != nil {
		return nil, err
	}
	if res.StatusCode >= 400 {
		failure := &Error{Status: res.StatusCode, Code: "http_error", Message: string(body)}
		var detail struct{ Error, Message string }
		if json.Unmarshal(body, &detail) == nil && detail.Error != "" {
			failure.Code, failure.Message = detail.Error, detail.Message
		}
		return nil, failure
	}
	return body, nil
}
