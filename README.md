# Booking.com Unofficial SDK

Unofficial **Booking.com API** client for Python, JavaScript/TypeScript, Go, PHP, Ruby, Java and C#. Search Booking.com accommodations by location and stay dates, view property details, pricing and review scores.

- **3 endpoints**, each returning JSON, with one method per endpoint in every language.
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
| [`GET /explore`](#get-explore) | Trip-planner combo: search a destination and enrich the top results with full property details in one call. | 10 |
| [`GET /hotel/{country}/{slug}`](#get-hotelcountryslug) | Fetch a single property's details: name, description, address, review score and stay price. | 10 |
| [`GET /search`](#get-search) | Search accommodations by location and optional stay dates; returns properties with price, star class, review score and distance. | 10 |

Try each one in the browser on the [Booking.com API page](https://maviapi.com/apis/booking?utm_source=github&utm_medium=readme&utm_campaign=sdk-booking).

## Authentication

A client takes the key you give it. With none, it reads the `MAVIAPI_API_KEY` environment variable, and then uses the shared demo key (30 requests a minute and 300 a day per network). To get your own, [sign up](https://maviapi.com/sign-up?utm_source=github&utm_medium=readme&utm_campaign=sdk-booking) and create a key on the [keys page](https://maviapi.com/dashboard/keys). A successful request uses the credits its endpoint lists; a failed request is free. Plans are on the [pricing page](https://maviapi.com/pricing?utm_source=github&utm_medium=readme&utm_campaign=sdk-booking).

## Errors

A request the API answers with an error status raises an `ApiError` (in Go, returns an `*Error`) with the HTTP status, a machine-readable code and a message. In Java it carries the status and the response body.

| Status | Code | Meaning |
|---|---|---|
| 400 | `bad_request` | A parameter is missing or cannot be used. |
| 401 | `missing_api_key` | No API key was sent, or the key is invalid or revoked (`missing_api_key`, `invalid_api_key`). |
| 402 | `credit_limit_reached` | The plan's credits for this period are used up. |
| 403 | `account_banned` | The account that owns the key is suspended. |
| 410 | `cursor_expired` | The stored copy of the list this cursor walks is gone. Start the list again without cursor. |
| 429 | `rate_limited` | Too many requests for this key (`rate_limited`), or too many at once for its plan (`concurrency_limited`). Wait the number of seconds in `Retry-After`. |
| 502 | `scrape_failed` | The source site could not be read this time. Retrying later usually works. |

## Endpoint reference

Base URL: `https://api.maviapi.com/v1/sites/booking`. API version 2026-11-26. The same contract is in [`openapi.json`](openapi.json).

### `GET /explore`

Trip-planner combo: search a destination and enrich the top results with full property details in one call.

Each successful request uses 10 credits.

Methods: `explore` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Explore` (Go) · `ExploreAsync` (C#)

Parameters:

- `q` (string, required): Destination free-text (alias location/ss). Example: `Rome`.
- `checkin` (string, optional): Example: `2027-01-14`.
- `checkout` (string, optional): Example: `2027-01-16`.
- `adults` (integer, optional): Example: `2`.
- `children` (integer, optional): Example: `0`.
- `rooms` (integer, optional): Example: `1`.
- `page` (integer, optional): Example: `1`.
- `details` (boolean, optional): Enrich the top results with full property details. One of: `true`, `false`. Example: `true`.
- `detail_count` (integer, optional): How many top results to enrich (1-5). Example: `3`.
- `limit` (integer, optional): Example: `3`.
- `offset` (integer, optional): Example: `0`.
- `refresh` (boolean, optional): Example: `false`.
- `undefined` (string, optional)
- `undefined` (string, optional)
- `undefined` (string, optional)

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "query": "Rome",
    "checkin": "2026-09-10",
    "checkout": "2026-09-12",
    "adults": 2,
    "children": 0,
    "rooms": 1,
    "page": 1,
    "details": true,
    "total": 6487,
    "count": 3,
    "results": [
      {
        "name": "MAX Hotel Amsterdam",
        "hotel_id": "nl/hotelmaxadam",
        "country": "nl",
        "hotel_slug": "hotelmaxadam",
        "url": "https://www.booking.com/hotel/nl/hotelmaxadam.html",
        "price": "€ 219",
        "price_amount": 219,
        "currency": "€",
        "stars": 2,
        "review_score": 6.6,
        "review_label": "Very Good",
        "review_count": 1606,
        "distance": "1.8 km from downtown",
        "image": "https://cf.bstatic.com/xdata/images/hotel/square240/864090609.webp",
        "detail": {
          "name": "MAX Hotel Amsterdam",
          "hotel_id": "nl/hotelmaxadam",
          "url": "https://www.booking.com/hotel/nl/hotelmaxadam.html",
          "description": "MAX Hotel Amsterdam is located near the Heineken Experience and the Albert Cuyp market.",
          "address": {
            "full": "Hemonystraat 7S, 1074 BK Amsterdam, Netherlands",
            "street": "Hemonystraat 7S",
            "locality": "Amsterdam",
            "region": "Noord-Holland",
            "postal_code": "1074 BK",
            "country": "Netherlands"
          },
          "review_score": 6.6,
          "review_count": 1606,
          "rating_best": 10,
          "image": "https://cf.bstatic.com/xdata/images/hotel/max500/864090609.jpg",
          "price": null,
          "price_amount": null,
          "currency": null
        }
      }
    ]
  },
  "cached": false,
  "source": "booking:combo",
  "pagination": {
    "total": 25,
    "limit": 5,
    "offset": 0,
    "count": 5,
    "has_more": true,
    "next_cursor": null
  },
  "fetched_at": null,
  "age": null
}
```

</details>

### `GET /hotel/{country}/{slug}`

Fetch a single property's details: name, description, address, review score and stay price.

Each successful request uses 10 credits.

Methods: `hotel_by_country_and_slug` (Python, Ruby) · `hotelByCountryAndSlug` (JavaScript/TypeScript, PHP, Java) · `HotelByCountryAndSlug` (Go) · `HotelByCountryAndSlugAsync` (C#)

Parameters:

- `country` (string, required, in the path): Booking country code from a search result's hotel_id (path param). Example: `nl`.
- `slug` (string, required, in the path): Booking property slug from a search result's hotel_id (path param). Example: `hotelmaxadam`.
- `checkin` (string, optional): Check-in date YYYY-MM-DD. Example: `2027-01-14`.
- `checkout` (string, optional): Check-out date YYYY-MM-DD. Example: `2027-01-16`.
- `adults` (integer, optional): Example: `2`.
- `rooms` (integer, optional): Example: `1`.
- `refresh` (boolean, optional): Example: `false`.
- `undefined` (string, optional)

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "name": "MAX Hotel Amsterdam",
    "hotel_id": "nl/hotelmaxadam",
    "url": "https://www.booking.com/hotel/nl/hotelmaxadam.html",
    "description": "MAX Hotel Amsterdam is located near the Heineken Experience and the Albert Cuyp market.",
    "address": {
      "full": "Hemonystraat 7S, 1074 BK Amsterdam, Netherlands",
      "street": "Hemonystraat 7S",
      "locality": "Amsterdam",
      "region": "Noord-Holland",
      "postal_code": "1074 BK",
      "country": "Netherlands"
    },
    "review_score": 6.6,
    "review_count": 1606,
    "rating_best": 10,
    "image": "https://cf.bstatic.com/xdata/images/hotel/max500/864090609.jpg",
    "price": null,
    "price_amount": null,
    "currency": null
  },
  "cached": false,
  "source": "https://www.booking.com/hotel/nl/hotelmaxadam.html",
  "fetched_at": null,
  "age": null
}
```

</details>

### `GET /search`

Search accommodations by location and optional stay dates; returns properties with price, star class, review score and distance.

Each successful request uses 10 credits.

Methods: `search` (Python, JavaScript/TypeScript, PHP, Ruby, Java) · `Search` (Go) · `SearchAsync` (C#)

Parameters:

- `location` (string, required): Destination free-text (city, region, landmark). Alias: ss, q. Example: `Amsterdam`.
- `checkin` (string, optional): Check-in date YYYY-MM-DD (pair with checkout; pricing only appears with dates). Example: `2027-01-14`.
- `checkout` (string, optional): Check-out date YYYY-MM-DD. Example: `2027-01-16`.
- `adults` (integer, optional): Number of adults. Example: `2`.
- `children` (integer, optional): Number of children (default age 10 each). Example: `0`.
- `rooms` (integer, optional): Number of rooms. Example: `1`.
- `page` (integer, optional): Source result page (1-based; each page ~25 properties, maps to Booking offset (page-1)*25). Example: `1`.
- `limit` (integer, optional): Max items to return from the page. Example: `5`.
- `offset` (integer, optional): Offset within the returned page. Example: `0`.
- `refresh` (boolean, optional): Bypass and repopulate the cache. Example: `false`.
- `undefined` (string, optional)
- `undefined` (string, optional)
- `undefined` (string, optional)

<details>
<summary>Example response</summary>

```json
{
  "data": {
    "location": "Amsterdam",
    "checkin": "2026-09-10",
    "checkout": "2026-09-12",
    "adults": 2,
    "children": 0,
    "rooms": 1,
    "page": 1,
    "total": 349,
    "count": 5,
    "results": [
      {
        "name": "MAX Hotel Amsterdam",
        "hotel_id": "nl/hotelmaxadam",
        "country": "nl",
        "hotel_slug": "hotelmaxadam",
        "url": "https://www.booking.com/hotel/nl/hotelmaxadam.html",
        "price": "€ 219",
        "price_amount": 219,
        "currency": "€",
        "stars": 2,
        "review_score": 6.6,
        "review_label": "Very Good",
        "review_count": 1606,
        "distance": "1.8 km from downtown",
        "image": "https://cf.bstatic.com/xdata/images/hotel/square240/864090609.webp"
      }
    ]
  },
  "cached": false,
  "source": "https://www.booking.com/searchresults.html?ss=Amsterdam&checkin=2026-09-10&checkout=2026-09-12",
  "pagination": {
    "total": 25,
    "limit": 5,
    "offset": 0,
    "count": 5,
    "has_more": true,
    "next_cursor": null
  },
  "fetched_at": null,
  "age": null
}
```

</details>

## More

- [Booking.com API page](https://maviapi.com/apis/booking?utm_source=github&utm_medium=readme&utm_campaign=sdk-booking): live examples and the changelog.
- [OpenAPI document](https://api.maviapi.com/v1/apis/booking/openapi.json) and [Postman collection](https://api.maviapi.com/v1/apis/booking/postman.json).
- [maviapi MCP server](https://maviapi.com/docs#mcp): the same API as tools for Claude, Cursor and other AI agents.
- [All maviapi APIs](https://maviapi.com/apis?utm_source=github&utm_medium=readme&utm_campaign=sdk-booking). Need a website that is not there? [Ask for it](https://maviapi.com/?utm_source=github&utm_medium=readme&utm_campaign=sdk-booking) and get an API for it.

Other unofficial SDKs: [Airbnb](https://github.com/maviapi-sdks/airbnb-unofficial-sdk) · [GetYourGuide](https://github.com/maviapi-sdks/getyourguide-unofficial-sdk) · [Google Search](https://github.com/maviapi-sdks/google-search-unofficial-sdk) · [Kiwi.com](https://github.com/maviapi-sdks/kiwi-unofficial-sdk) · [MarineTraffic](https://github.com/maviapi-sdks/marinetraffic-unofficial-sdk) · [Speedtest](https://github.com/maviapi-sdks/speedtest-unofficial-sdk) · [Trainline](https://github.com/maviapi-sdks/trainline-unofficial-sdk) · [Trendyol](https://github.com/maviapi-sdks/trendyol-unofficial-sdk) · [Tripadvisor](https://github.com/maviapi-sdks/tripadvisor-unofficial-sdk) · [Yemeksepeti](https://github.com/maviapi-sdks/yemeksepeti-unofficial-sdk)

## License

MIT. See [LICENSE](LICENSE).
