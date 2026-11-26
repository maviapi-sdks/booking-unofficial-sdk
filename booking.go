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

// Explore: Trip-planner combo: search a destination and enrich the top results with full
// property details in one call.
//
// Each successful request uses 10 credits.
//
// Parameters:
//
//   - q (string, required): Destination free-text (alias location/ss)
//   - checkin (string)
//   - checkout (string)
//   - adults (integer)
//   - children (integer)
//   - rooms (integer)
//   - page (integer)
//   - details (boolean): Enrich the top results with full property details. One of:
//     true, false
//   - detail_count (integer): How many top results to enrich (1-5)
//   - limit (integer)
//   - offset (integer)
//   - refresh (boolean)
//   - undefined (string)
//   - undefined (string)
//   - undefined (string)
func (c *Client) Explore(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/explore", params, "q")
}

// HotelByCountryAndSlug: Fetch a single property's details: name, description, address, review score and stay
// price.
//
// Each successful request uses 10 credits.
//
// Parameters:
//
//   - country (string, required): Booking country code from a search result's hotel_id
//     (path param)
//   - slug (string, required): Booking property slug from a search result's hotel_id
//     (path param)
//   - checkin (string): Check-in date YYYY-MM-DD
//   - checkout (string): Check-out date YYYY-MM-DD
//   - adults (integer)
//   - rooms (integer)
//   - refresh (boolean)
//   - undefined (string)
func (c *Client) HotelByCountryAndSlug(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/hotel/{country}/{slug}", params, "country", "slug")
}

// Search: Search accommodations by location and optional stay dates; returns properties with
// price, star class, review score and distance.
//
// Each successful request uses 10 credits.
//
// Parameters:
//
//   - location (string, required): Destination free-text (city, region, landmark).
//     Alias: ss, q
//   - checkin (string): Check-in date YYYY-MM-DD (pair with checkout; pricing only
//     appears with dates)
//   - checkout (string): Check-out date YYYY-MM-DD
//   - adults (integer): Number of adults
//   - children (integer): Number of children (default age 10 each)
//   - rooms (integer): Number of rooms
//   - page (integer): Source result page (1-based; each page ~25 properties, maps to
//     Booking offset (page-1)*25)
//   - limit (integer): Max items to return from the page
//   - offset (integer): Offset within the returned page
//   - refresh (boolean): Bypass and repopulate the cache
//   - undefined (string)
//   - undefined (string)
//   - undefined (string)
func (c *Client) Search(ctx context.Context, params Params) (json.RawMessage, error) {
	return c.get(ctx, "/search", params, "location")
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
