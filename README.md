# Booking.com Unofficial SDK

Unofficial **Booking.com API** client for Python, JavaScript/TypeScript, Go, PHP, Ruby, Java and C#. Search Booking.com accommodations by location and stay dates, view property details, pricing and review scores.

- **4 endpoints**, each returning JSON, with one method per endpoint in every language.
- **Works with no setup.** With no key, a client uses a shared demo key (30 requests a minute and 300 a day per network).
- **Your own key lifts the limit.** [Create a free key](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-booking): a 7-day trial with 5,000 credits, no card.
- **Kept working.** The API is hosted by [maviapi](https://maviapi.com/apis/booking?utm_source=github&utm_medium=readme&utm_campaign=sdk-booking), which monitors it and repairs it when the website changes.

> This project is not affiliated with, endorsed by or sponsored by Booking.com (booking.com). All trademarks belong to their owners.

## Quick start

### Python

```bash
pip install "git+https://github.com/maviapi-sdks/booking-unofficial-sdk#subdirectory=python"
```

```python
from booking_sdk import BookingClient

client = BookingClient()  # or BookingClient("mvk_live_...")
result = client.explore(q="Rome")
print(result)
```

### JavaScript / TypeScript

```bash
npm install github:maviapi-sdks/booking-unofficial-sdk
```

```javascript
import { BookingClient } from "booking-unofficial-sdk";

const client = new BookingClient(); // or new BookingClient({ apiKey: "mvk_live_..." })
const result = await client.explore({ q: "Rome" });
console.log(result);
```

### Go

```bash
go get github.com/maviapi-sdks/booking-unofficial-sdk
```

```go
package main

import (
	"context"
	"fmt"
	"log"

	booking "github.com/maviapi-sdks/booking-unofficial-sdk"
)

func main() {
	client := booking.New("") // or booking.New("mvk_live_...")
	result, err := client.Explore(context.Background(), booking.Params{"q": "Rome"})
	if err != nil {
		log.Fatal(err)
	}
	fmt.Println(string(result))
}
```

### PHP

```bash
composer config repositories.booking-unofficial-sdk vcs https://github.com/maviapi-sdks/booking-unofficial-sdk
composer require maviapi-sdks/booking-unofficial-sdk:dev-main
```

```php
<?php

require 'vendor/autoload.php';

use BookingSdk\BookingClient;

$client = new BookingClient(); // or new BookingClient('mvk_live_...')
$result = $client->explore(q: 'Rome');
print_r($result);
```

### Ruby

```ruby
# Gemfile
gem "booking_sdk", git: "https://github.com/maviapi-sdks/booking-unofficial-sdk", branch: "main"
```

```ruby
require "booking_sdk"

client = BookingSdk::Client.new # or BookingSdk::Client.new(api_key: "mvk_live_...")
result = client.explore(q: "Rome")
puts result
```

### Java

```xml
<!-- pom.xml: the JitPack repository, then the dependency -->
<repository>
  <id>jitpack.io</id>
  <url>https://jitpack.io</url>
</repository>

<dependency>
  <groupId>com.github.maviapi-sdks</groupId>
  <artifactId>booking-unofficial-sdk</artifactId>
  <version>main-SNAPSHOT</version>
</dependency>
```

The client is one file with no dependencies, so you can also copy [`BookingClient.java`](java/src/main/java/com/maviapi/booking/BookingClient.java) into your project.

```java
import com.maviapi.booking.BookingClient;
import java.util.Map;

public class Example {
    public static void main(String[] args) {
        BookingClient client = new BookingClient(); // or new BookingClient("mvk_live_...")
        String json = client.explore(Map.of("q", "Rome"));
        System.out.println(json);
    }
}
```

### C#

```bash
git clone https://github.com/maviapi-sdks/booking-unofficial-sdk
dotnet add reference booking-unofficial-sdk/csharp/BookingSdk.csproj
```

The client is one file with no dependencies, so you can also copy [`BookingClient.cs`](csharp/BookingClient.cs) into your project.

```csharp
using BookingSdk;

var client = new BookingClient(); // or new BookingClient("mvk_live_...")
var result = await client.ExploreAsync(new Dictionary<string, object?> { ["q"] = "Rome" });
Console.WriteLine(result);
```

## Endpoints

| Endpoint | What it returns | Credits per call |
|---|---|---|
| [`GET /explore`](#get-explore) | A Booking.com destination search with full property details attached to the top results. | 25 |
| [`GET /hotel/{country}/{slug}`](#get-hotelcountryslug) | One Booking.com property with description, address, guest review score and main photo. | 25 |
| [`GET /search`](#get-search) | Properties Booking.com lists for a destination, in its popularity order, 25 per page. | 25 |
| [`GET /search-map`](#get-search-map) | Properties Booking.com holds inside a map area for given stay dates, 100 per page in Booking's popularity order. | 25 |

Try each one in the browser on the [Booking.com API page](https://maviapi.com/apis/booking?utm_source=github&utm_medium=readme&utm_campaign=sdk-booking).

## Authentication

A client takes the key you give it. With none, it reads the `MAVIAPI_API_KEY` environment variable, and then uses the shared demo key (30 requests a minute and 300 a day per network). To get your own, [sign up](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-booking) and create a key on the [keys page](https://maviapi.com/dashboard/keys). A successful request uses the credits its endpoint lists; a failed request is free. Plans are on the [pricing page](https://maviapi.com/pricing?utm_source=github&utm_medium=readme&utm_campaign=sdk-booking).

## Errors

A request the API answers with an error status raises an `ApiError` (in Go, returns an `*Error`) with the HTTP status, a machine-readable code and a message. In Java it carries the status and the response body.

| Status | Code | Meaning |
|---|---|---|
| 400 | `bad_request` | A parameter is missing or cannot be used (`bad_request`), or, with the `x-maviapi-strict: 1` request header, a query param the operation does not take was sent (`unknown_param`, with the names in `params`). |
| 401 | `missing_api_key` | No API key was sent, or the key is invalid or revoked (`missing_api_key`, `invalid_api_key`). |
| 402 | `credit_limit_reached` | The plan's credits for this period are used up. |
| 403 | `account_banned` | The account that owns the key is suspended. |
| 410 | `cursor_expired` | The stored copy of the list this cursor walks is gone. Start the list again without cursor. |
| 429 | `rate_limited` | Too many requests for this key (`rate_limited`), or too many at once for its plan (`concurrency_limited`). Wait the number of seconds in `Retry-After`. |
| 502 | `scrape_failed` | The source site could not be read this time. Retrying later usually works. |

## Endpoint reference

Base URL: `https://api.maviapi.com/v1/sites/booking`. API version 2026-12-02. The same contract is in [`openapi.json`](openapi.json).

### `GET /explore`

A Booking.com destination search with full property details attached to the top results.

Same results and order as /search, 25 per page. detail is null for a result whose details could not be fetched, and absent beyond the first detail_count results or when details=false.

Each successful request uses 25 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `explore` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Explore` (Go) · `ExploreAsync` (C#)

Parameters:

- `q` (string, optional): destination free text (city, region, landmark), e.g. "Rome". Example: `Rome`.
- `checkin` (string, optional): check-in date YYYY-MM-DD (pair with checkout; prices appear only with dates).
- `checkout` (string, optional): check-out date YYYY-MM-DD.
- `adults` (integer, optional): number of adults. Example: `2`.
- `children` (integer, optional): number of children (each taken as 10 years old). Example: `0`.
- `rooms` (integer, optional): number of rooms. Example: `1`.
- `page` (integer, optional): result page, 1-based; page n holds results (n-1)*25+1 .. n*25. Example: `1`.
- `details` (boolean, optional): true to enrich the top results with full property details. Example: `true`.
- `detail_count` (integer, optional): how many top results to enrich, 1-5. Example: `3`.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "query": "Rome",
    "checkin": null,
    "checkout": null,
    "adults": 2,
    "children": 0,
    "rooms": 1,
    "page": 1,
    "details": true,
    "total": 9734,
    "count": 25,
    "results": [
      {
        "name": "Florea Palace",
        "hotel_id": "it/florea",
        "country": "it",
        "hotel_slug": "florea",
        "url": "https://www.booking.com/hotel/it/florea.html",
        "price": null,
        "price_amount": null,
        "currency": null,
        "stars": null,
        "review_score": 8.8,
        "review_label": "Excellent",
        "review_count": 1396,
        "distance": null,
        "image": "https://cf.bstatic.com/xdata/images/hotel/square240/197093489.webp?k=00143add9a386ddd3598d2bc5448bdff253aeb84a441c8228ec178b0b603e180&o=",
        "detail": {
          "name": "Florea Palace",
          "hotel_id": "it/florea",
          "url": "https://www.booking.com/hotel/it/florea.html",
          "description": "Florea Palace is located in Rome, just a 17-minute walk from Roman Forum and one mile from Quirinale Palace.",
          "address": {
            "full": "Corso Vittorio Emanuele II 173, Navona, 00186 Rome, Italy",
            "street": "Corso Vittorio Emanuele II 173",
            "locality": "Corso Vittorio Emanuele II 173",
            "region": "Lazio",
            "postal_code": "00186",
            "country": "Italy"
          },
          "review_score": 8.8,
          "review_count": 1396,
          "rating_best": 10,
          "image": "https://cf.bstatic.com/xdata/images/hotel/max500/197093460.jpg?k=fb6685fb8432fa901dd2ce8d0a18139d7caf5e164458c0ad32da590d892214a4&o=&hp=1",
          "price": null,
          "price_amount": null,
          "currency": null
        }
      }
    ],
    "pagination": {
      "count": 25,
      "has_more": true,
      "next_cursor": "WzEsIjhmYjc2OGM5IixudWxsLDAseyJwYWdlIjoyfV0"
    },
    "fetched_at": "2026-11-27T09:52:19.452Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /hotel/{country}/{slug}`

One Booking.com property with description, address, guest review score and main photo.

The lowest total stay price is given when stay dates are given; it is null without dates or when nothing is available.

Each successful request uses 25 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `hotel_by_country_and_slug` (Python, Ruby) · `hotelByCountryAndSlug` (JavaScript/TypeScript, PHP, Java) · `HotelByCountryAndSlug` (Go) · `HotelByCountryAndSlugAsync` (C#)

Parameters:

- `country` (string, required, in the path): Booking country code, the part before "/" in a search result's hotel_id, e.g. "nl". Example: `nl`.
- `slug` (string, required, in the path): Booking property slug, the part after "/" in a search result's hotel_id, e.g. "hotelmaxadam". Example: `hotelmaxadam`.
- `checkin` (string, optional): check-in date YYYY-MM-DD (pair with checkout).
- `checkout` (string, optional): check-out date YYYY-MM-DD.
- `adults` (integer, optional): number of adults. Example: `2`.
- `rooms` (integer, optional): number of rooms. Example: `1`.
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "name": "MAX Hotel Amsterdam",
    "hotel_id": "nl/hotelmaxadam",
    "url": "https://www.booking.com/hotel/nl/hotelmaxadam.html",
    "description": "MAX Hotel Amsterdam Next Building is located only 984 feet from the Heineken Experience and the Albert Cuyp market.",
    "address": {
      "full": "Hemonystraat 7S, 1074 BK Amsterdam, Netherlands",
      "street": "Hemonystraat 7S",
      "locality": "Hemonystraat 7S",
      "region": "Noord-Holland",
      "postal_code": "1074 BK",
      "country": "Netherlands"
    },
    "review_score": 6.7,
    "review_count": 1482,
    "rating_best": 10,
    "image": "https://cf.bstatic.com/xdata/images/hotel/max500/864090609.jpg?k=58455e1361d5f7b91c787daac55e1e8b2820af943fb2ee02c9f522e963912d3f&o=&hp=1",
    "price": null,
    "price_amount": null,
    "currency": null,
    "fetched_at": "2026-11-27T09:52:16.624Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /search`

Properties Booking.com lists for a destination, in its popularity order, 25 per page.

When stay dates are given, each row carries the total stay price. total is how many properties Booking holds for the search.

Each successful request uses 25 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `search` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Search` (Go) · `SearchAsync` (C#)

Parameters:

- `location` (string, optional): destination free text (city, region, landmark), e.g. "Amsterdam". Example: `Amsterdam`.
- `checkin` (string, optional): check-in date YYYY-MM-DD (pair with checkout; prices appear only with dates).
- `checkout` (string, optional): check-out date YYYY-MM-DD.
- `adults` (integer, optional): number of adults. Example: `2`.
- `children` (integer, optional): number of children (each taken as 10 years old). Example: `0`.
- `rooms` (integer, optional): number of rooms. Example: `1`.
- `page` (integer, optional): result page, 1-based; page n holds results (n-1)*25+1 .. n*25. Example: `1`.
- `limit` (integer, optional): Rows in one page, 1 to 200 (default 50).
- `offset` (integer, optional): Rows to skip before the page starts (default 0).
- `fields` (string, optional): Row fields to keep in a list answer, comma separated (at most 50). A dot reaches into an object, or into each object of an array (venue.city). A name no row has is a 400 that lists the fields a row has.
- `cursor` (string, optional): pagination.next_cursor of the previous page, sent with the same other params: the next page of the same stored copy of the list, so a walk never skips or repeats a row when the cache refreshes or the site reorders. A cursor for other params is 400 invalid_cursor; a copy that is gone is 410 cursor_expired (start again without cursor).
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "location": "Amsterdam",
    "checkin": null,
    "checkout": null,
    "adults": 2,
    "children": 0,
    "rooms": 1,
    "page": 1,
    "total": 1120,
    "count": 25,
    "results": [
      {
        "name": "The Social Hub Amsterdam City",
        "hotel_id": "nl/the-social-hub-amsterdam-city",
        "country": "nl",
        "hotel_slug": "the-social-hub-amsterdam-city",
        "url": "https://www.booking.com/hotel/nl/the-social-hub-amsterdam-city.html",
        "price": null,
        "price_amount": null,
        "currency": null,
        "stars": 4,
        "review_score": 8.6,
        "review_label": "Excellent",
        "review_count": 10123,
        "distance": "2.4 km from downtown",
        "image": "https://cf.bstatic.com/xdata/images/hotel/square240/842602876.webp?k=5b117730581277c4c2c900ecc70c9f38e00541bf1d7f72fa11100d901224427a&o="
      }
    ],
    "pagination": {
      "count": 25,
      "has_more": true,
      "next_cursor": "WzEsIjhhZjEzOWI3IixudWxsLDAseyJwYWdlIjoyfV0"
    },
    "fetched_at": "2026-11-27T09:52:15.312Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "pagination": {
    "total": null,
    "limit": null,
    "offset": null,
    "count": null,
    "has_more": null,
    "next_cursor": null
  },
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

### `GET /search-map`

Properties Booking.com holds inside a map area for given stay dates, 100 per page in Booking's popularity order.

price_amount is the total for the whole stay. hotel_id (country/slug) works with /hotel, and url carries the dates and guests. `total` is how many properties Booking holds for the area.

Each successful request uses 25 credits.

An answer is kept up to 6 hours and given again to the same request; `age` (or the `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or `max_age=0` to read the site now.

Methods: `search_map` (Python, Ruby) · `searchMap` (JavaScript/TypeScript, PHP, Java) · `SearchMap` (Go) · `SearchMapAsync` (C#)

Parameters:

- `north` (string, optional): northern edge of the box, decimal degrees latitude (WGS-84). Example: `52.382`.
- `south` (string, optional): southern edge of the box, decimal degrees latitude. Example: `52.332`.
- `east` (string, optional): eastern edge of the box, decimal degrees longitude. Example: `4.945`.
- `west` (string, optional): western edge of the box, decimal degrees longitude. Example: `4.847`.
- `lat` (string, optional): centre latitude; with lng and radius_km it replaces the box by the square reaching radius_km from the centre in each direction (each row then has distance_km from the centre).
- `lng` (string, optional): centre longitude.
- `radius_km` (string, optional): half the side of that square, in km (0.1-100).
- `checkin` (string, optional): check-in date YYYY-MM-DD; defaults to 30 days from today.
- `checkout` (string, optional): check-out date YYYY-MM-DD; defaults to 2 nights after checkin.
- `adults` (integer, optional): number of adults. Example: `2`.
- `children` (integer, optional): number of children (each taken as 10 years old). Example: `0`.
- `rooms` (integer, optional): number of rooms. Example: `1`.
- `currency` (string, optional): ISO 4217 code for prices, e.g. "USD"; defaults to EUR.
- `page` (integer, optional): result page, 1-based; page n holds results (n-1)*100+1 .. n*100. Example: `1`.
- `max_age` (integer, optional): Serve a stored answer only when it was read at most this many seconds ago (0 to 86400); older, the site is read again. Without it a stored answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is refresh=true. Any other value is 400 invalid_max_age.

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "box": {
      "north": 52.382,
      "south": 52.332,
      "east": 4.945,
      "west": 4.847
    },
    "checkin": "2026-12-28",
    "checkout": "2026-12-30",
    "adults": 2,
    "children": 0,
    "rooms": 1,
    "currency": "EUR",
    "page": 1,
    "total": 412,
    "count": 100,
    "results": [
      {
        "name": "Olympic Hotel",
        "hotel_id": "nl/olympic-amsterdam123",
        "latitude": 52.341453,
        "longitude": 4.853175,
        "address": "12 IJsbaanpad",
        "property_type": "hotel",
        "property_type_id": 204,
        "stars": 4,
        "review_score": 8.8,
        "review_label": "Excellent",
        "review_count": 7496,
        "price_amount": 259.67,
        "currency": "EUR",
        "taxes_included": false,
        "free_cancellation": false,
        "sold_out": false,
        "images": [
          "https://cf.bstatic.com/xdata/images/hotel/square600/300092717.webp?k=61007e80fca1d397717fc6257a4cd4f5fc3c29cc63b115a594e95e2ab0ae7e9f&o="
        ],
        "url": "https://www.booking.com/hotel/nl/olympic-amsterdam123.html?checkin=2026-12-28&checkout=2026-12-30&group_adults=2&group_children=0&no_rooms=1"
      }
    ],
    "pagination": {
      "count": 100,
      "has_more": true,
      "next_cursor": "WzEsIjhjOTA2ZGNmIixudWxsLDAseyJwYWdlIjoyfV0"
    },
    "fetched_at": "2026-11-28T14:24:44.236Z",
    "age": 0
  },
  "cached": null,
  "source": null,
  "fetched_at": "2026-11-25T09:30:00.000Z",
  "age": 0
}
```

</details>

## More

- [Booking.com API page](https://maviapi.com/apis/booking?utm_source=github&utm_medium=readme&utm_campaign=sdk-booking): live examples and the changelog.
- [OpenAPI document](https://api.maviapi.com/v1/apis/booking/openapi.json) and [Postman collection](https://api.maviapi.com/v1/apis/booking/postman.json).
- [maviapi MCP server](https://maviapi.com/docs#mcp): the same API as tools for Claude, Cursor and other AI agents.
- [All maviapi APIs](https://maviapi.com/apis?utm_source=github&utm_medium=readme&utm_campaign=sdk-booking). Need a website that is not there? [Ask for it](https://maviapi.com/?utm_source=github&utm_medium=readme&utm_campaign=sdk-booking) and get an API for it.

Other unofficial SDKs: [Airbnb](https://github.com/maviapi-sdks/airbnb-unofficial-sdk) · [Brave Search](https://github.com/maviapi-sdks/search-brave-unofficial-sdk) · [FlightList](https://github.com/maviapi-sdks/flightlist-unofficial-sdk) · [GetYourGuide](https://github.com/maviapi-sdks/getyourguide-unofficial-sdk) · [Google Search](https://github.com/maviapi-sdks/google-search-unofficial-sdk) · [Kiwi.com](https://github.com/maviapi-sdks/kiwi-unofficial-sdk) · [Madrid Cultural Agenda](https://github.com/maviapi-sdks/madrid-cultural-agenda-unofficial-sdk) · [MarineTraffic](https://github.com/maviapi-sdks/marinetraffic-unofficial-sdk) · [Speedtest](https://github.com/maviapi-sdks/speedtest-unofficial-sdk) · [Trainline](https://github.com/maviapi-sdks/trainline-unofficial-sdk) · [Trendyol](https://github.com/maviapi-sdks/trendyol-unofficial-sdk) · [Tripadvisor](https://github.com/maviapi-sdks/tripadvisor-unofficial-sdk) · [Yemeksepeti](https://github.com/maviapi-sdks/yemeksepeti-unofficial-sdk) · [YouTube](https://github.com/maviapi-sdks/youtube-unofficial-sdk)

## License

MIT. See [LICENSE](LICENSE).
