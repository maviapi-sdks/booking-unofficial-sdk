"""Unofficial Booking.com API client for Python.

Search Booking.com accommodations by location and stay dates, view property details, pricing and review scores.

Not affiliated with Booking.com. Endpoint reference: https://maviapi.com/apis/booking
"""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, Optional

__version__ = "0.1.0"
__all__ = ["BookingClient", "ApiError", "DEMO_KEY"]

DEMO_KEY = "mvk_test_playground_5f3c1a8d"


class ApiError(Exception):
    """An error status answered by the API."""

    def __init__(self, status: int, code: str, message: str) -> None:
        super().__init__(f"{status} {code}: {message}")
        self.status = status
        self.code = code
        self.message = message


class BookingClient:
    """Booking.com API client.

    With no api_key it uses the MAVIAPI_API_KEY environment variable, then the
    shared demo key.
    """

    def __init__(
        self,
        api_key: Optional[str] = None,
        *,
        base_url: Optional[str] = None,
        timeout: float = 120.0,
    ) -> None:
        self.api_key = api_key or os.environ.get("MAVIAPI_API_KEY") or DEMO_KEY
        root = base_url or os.environ.get("MAVIAPI_BASE_URL") or "https://api.maviapi.com"
        self.base_url = root.rstrip("/") + "/v1/sites/booking"
        self.timeout = timeout

    def explore(self, *, q: Optional[str] = None, checkin: Optional[str] = None, checkout: Optional[str] = None, adults: Optional[int] = None, children: Optional[int] = None, rooms: Optional[int] = None, page: Optional[int] = None, details: Optional[bool] = None, detail_count: Optional[int] = None, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Search a destination (same results as /search, 25 per page in Booking's popularity
        order) and attach full property details (description, address, rating scale, large
        photo, stay price) as `detail` to the top results. `detail` is null for a result
        whose details could not be fetched and absent beyond the first detail_count results
        or when details=false.

        Each successful request uses 25 credits.

        Parameters:
          q (string): destination free text (city, region, landmark), e.g. "Rome"
          checkin (string): check-in date YYYY-MM-DD (pair with checkout; prices appear
            only with dates)
          checkout (string): check-out date YYYY-MM-DD
          adults (integer): number of adults
          children (integer): number of children (each taken as 10 years old)
          rooms (integer): number of rooms
          page (integer): result page, 1-based; page n holds results (n-1)*25+1 .. n*25
          details (boolean): true to enrich the top results with full property details
          detail_count (integer): how many top results to enrich, 1-5
          limit (integer): Rows in one page, 1 to 200 (default 50)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/explore", {"q": q, "checkin": checkin, "checkout": checkout, "adults": adults, "children": children, "rooms": rooms, "page": page, "details": details, "detail_count": detail_count, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def hotel_by_country_and_slug(self, *, country: str, slug: str, checkin: Optional[str] = None, checkout: Optional[str] = None, adults: Optional[int] = None, rooms: Optional[int] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        One Booking.com property: name, description, postal address, guest review score and
        count, main photo and, when stay dates are given, the lowest total price shown for
        the stay (null without dates or when nothing is available).

        Each successful request uses 25 credits.

        Parameters:
          country (string, required): Booking country code, the part before "/" in a
            search result's hotel_id, e.g. "nl"
          slug (string, required): Booking property slug, the part after "/" in a search
            result's hotel_id, e.g. "hotelmaxadam"
          checkin (string): check-in date YYYY-MM-DD (pair with checkout)
          checkout (string): check-out date YYYY-MM-DD
          adults (integer): number of adults
          rooms (integer): number of rooms
          undefined (string)
        """
        return self._get("/hotel/{country}/{slug}", {"country": country, "slug": slug, "checkin": checkin, "checkout": checkout, "adults": adults, "rooms": rooms, undefined: undefined})

    def search(self, *, location: Optional[str] = None, checkin: Optional[str] = None, checkout: Optional[str] = None, adults: Optional[int] = None, children: Optional[int] = None, rooms: Optional[int] = None, page: Optional[int] = None, limit: Optional[int] = None, offset: Optional[int] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Properties Booking.com lists for a destination, in Booking's own popularity order,
        25 per page, with star class, guest review score, distance from the centre and, when
        stay dates are given, the total stay price. `total` is how many properties Booking
        holds for the search.

        Each successful request uses 25 credits.

        Parameters:
          location (string): destination free text (city, region, landmark), e.g.
            "Amsterdam"
          checkin (string): check-in date YYYY-MM-DD (pair with checkout; prices appear
            only with dates)
          checkout (string): check-out date YYYY-MM-DD
          adults (integer): number of adults
          children (integer): number of children (each taken as 10 years old)
          rooms (integer): number of rooms
          page (integer): result page, 1-based; page n holds results (n-1)*25+1 .. n*25
          limit (integer): Rows in one page, 1 to 200 (default 50)
          offset (integer): Rows to skip before the page starts (default 0)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/search", {"location": location, "checkin": checkin, "checkout": checkout, "adults": adults, "children": children, "rooms": rooms, "page": page, "limit": limit, "offset": offset, undefined: undefined, undefined: undefined, undefined: undefined})

    def search_map(self, *, north: Optional[str] = None, south: Optional[str] = None, east: Optional[str] = None, west: Optional[str] = None, lat: Optional[str] = None, lng: Optional[str] = None, radius_km: Optional[str] = None, checkin: Optional[str] = None, checkout: Optional[str] = None, adults: Optional[int] = None, children: Optional[int] = None, rooms: Optional[int] = None, currency: Optional[str] = None, page: Optional[int] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Properties Booking.com holds inside a map area for given stay dates, as on the
        site's "Show on map" view, 100 per page in Booking's popularity order. Each row has
        name, hotel_id (country/slug, usable with /hotel), latitude, longitude,
        property_type, stars, review score, label and count, the total price for the whole
        stay (price_amount, currency), taxes_included, free_cancellation, photo URLs and a
        property page url carrying the dates and guests. `total` is how many properties
        Booking holds for the area.

        Each successful request uses 25 credits.

        Parameters:
          north (string): northern edge of the box, decimal degrees latitude (WGS-84)
          south (string): southern edge of the box, decimal degrees latitude
          east (string): eastern edge of the box, decimal degrees longitude
          west (string): western edge of the box, decimal degrees longitude
          lat (string): centre latitude; with lng and radius_km it replaces the box by the
            square reaching radius_km from the centre in each direction (each row then has
            distance_km from the centre)
          lng (string): centre longitude
          radius_km (string): half the side of that square, in km (0.1-100)
          checkin (string): check-in date YYYY-MM-DD; defaults to 30 days from today
          checkout (string): check-out date YYYY-MM-DD; defaults to 2 nights after checkin
          adults (integer): number of adults
          children (integer): number of children (each taken as 10 years old)
          rooms (integer): number of rooms
          currency (string): ISO 4217 code for prices, e.g. "USD"; defaults to EUR
          page (integer): result page, 1-based; page n holds results (n-1)*100+1 .. n*100
          undefined (string)
        """
        return self._get("/search-map", {"north": north, "south": south, "east": east, "west": west, "lat": lat, "lng": lng, "radius_km": radius_km, "checkin": checkin, "checkout": checkout, "adults": adults, "children": children, "rooms": rooms, "currency": currency, "page": page, undefined: undefined})

    def _get(self, path: str, params: Dict[str, Any]) -> Dict[str, Any]:
        query = {}
        for name, value in params.items():
            if value is None:
                continue
            text = str(value).lower() if isinstance(value, bool) else str(value)
            token = "{" + name + "}"
            if token in path:
                path = path.replace(token, urllib.parse.quote(text, safe=""))
            else:
                query[name] = text
        url = self.base_url + path + ("?" + urllib.parse.urlencode(query) if query else "")
        request = urllib.request.Request(
            url,
            headers={
                "Authorization": "Bearer " + self.api_key,
                "Accept": "application/json",
                "User-Agent": "booking-unofficial-sdk/0.1.0 (python)",
            },
        )
        try:
            with urllib.request.urlopen(request, timeout=self.timeout) as response:
                return json.loads(response.read())
        except urllib.error.HTTPError as error:
            body = error.read().decode("utf-8", "replace")
            try:
                detail = json.loads(body)
            except ValueError:
                detail = None
            if not isinstance(detail, dict):
                detail = {}
            raise ApiError(
                error.code,
                str(detail.get("error", "http_error")),
                str(detail.get("message", body[:200])),
            ) from None
