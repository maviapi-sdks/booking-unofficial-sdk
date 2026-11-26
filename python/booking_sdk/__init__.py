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

    def explore(self, *, q: str, checkin: Optional[str] = None, checkout: Optional[str] = None, adults: Optional[int] = None, children: Optional[int] = None, rooms: Optional[int] = None, page: Optional[int] = None, details: Optional[bool] = None, detail_count: Optional[int] = None, limit: Optional[int] = None, offset: Optional[int] = None, refresh: Optional[bool] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Trip-planner combo: search a destination and enrich the top results with full
        property details in one call.

        Each successful request uses 10 credits.

        Parameters:
          q (string, required): Destination free-text (alias location/ss)
          checkin (string)
          checkout (string)
          adults (integer)
          children (integer)
          rooms (integer)
          page (integer)
          details (boolean): Enrich the top results with full property details. One of:
            true, false
          detail_count (integer): How many top results to enrich (1-5)
          limit (integer)
          offset (integer)
          refresh (boolean)
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/explore", {"q": q, "checkin": checkin, "checkout": checkout, "adults": adults, "children": children, "rooms": rooms, "page": page, "details": details, "detail_count": detail_count, "limit": limit, "offset": offset, "refresh": refresh, undefined: undefined, undefined: undefined, undefined: undefined})

    def hotel_by_country_and_slug(self, *, country: str, slug: str, checkin: Optional[str] = None, checkout: Optional[str] = None, adults: Optional[int] = None, rooms: Optional[int] = None, refresh: Optional[bool] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Fetch a single property's details: name, description, address, review score and stay
        price.

        Each successful request uses 10 credits.

        Parameters:
          country (string, required): Booking country code from a search result's hotel_id
            (path param)
          slug (string, required): Booking property slug from a search result's hotel_id
            (path param)
          checkin (string): Check-in date YYYY-MM-DD
          checkout (string): Check-out date YYYY-MM-DD
          adults (integer)
          rooms (integer)
          refresh (boolean)
          undefined (string)
        """
        return self._get("/hotel/{country}/{slug}", {"country": country, "slug": slug, "checkin": checkin, "checkout": checkout, "adults": adults, "rooms": rooms, "refresh": refresh, undefined: undefined})

    def search(self, *, location: str, checkin: Optional[str] = None, checkout: Optional[str] = None, adults: Optional[int] = None, children: Optional[int] = None, rooms: Optional[int] = None, page: Optional[int] = None, limit: Optional[int] = None, offset: Optional[int] = None, refresh: Optional[bool] = None, undefined: Optional[str] = None, undefined: Optional[str] = None, undefined: Optional[str] = None) -> Dict[str, Any]:
        """
        Search accommodations by location and optional stay dates; returns properties with
        price, star class, review score and distance.

        Each successful request uses 10 credits.

        Parameters:
          location (string, required): Destination free-text (city, region, landmark).
            Alias: ss, q
          checkin (string): Check-in date YYYY-MM-DD (pair with checkout; pricing only
            appears with dates)
          checkout (string): Check-out date YYYY-MM-DD
          adults (integer): Number of adults
          children (integer): Number of children (default age 10 each)
          rooms (integer): Number of rooms
          page (integer): Source result page (1-based; each page ~25 properties, maps to
            Booking offset (page-1)*25)
          limit (integer): Max items to return from the page
          offset (integer): Offset within the returned page
          refresh (boolean): Bypass and repopulate the cache
          undefined (string)
          undefined (string)
          undefined (string)
        """
        return self._get("/search", {"location": location, "checkin": checkin, "checkout": checkout, "adults": adults, "children": children, "rooms": rooms, "page": page, "limit": limit, "offset": offset, "refresh": refresh, undefined: undefined, undefined: undefined, undefined: undefined})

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
