# frozen_string_literal: true

# Unofficial Booking.com API client for Ruby.
# Not affiliated with Booking.com. Endpoint reference: https://maviapi.com/apis/booking

require "json"
require "net/http"
require "uri"

module BookingSdk
  VERSION = "0.1.0"
  DEMO_KEY = "mvk_test_playground_5f3c1a8d"

  # An error status answered by the API.
  class ApiError < StandardError
    attr_reader :status, :code

    def initialize(status, code, message)
      super("#{status} #{code}: #{message}")
      @status = status
      @code = code
    end
  end

  class Client
    # With no api_key it uses the MAVIAPI_API_KEY environment variable, then the
    # shared demo key.
    def initialize(api_key: nil, base_url: nil, timeout: 120)
      given = ->(*values) { values.find { |value| value && !value.empty? } }
      @api_key = given.call(api_key, ENV["MAVIAPI_API_KEY"], DEMO_KEY)
      root = given.call(base_url, ENV["MAVIAPI_BASE_URL"], "https://api.maviapi.com")
      @base_url = root.sub(%r{/+\z}, "") + "/v1/sites/booking"
      @timeout = timeout
    end

    # A Booking.com destination search with full property details attached to the top
    # results.
    #
    # Same results and order as /search, 25 per page. detail is null for a result whose
    # details could not be fetched, and absent beyond the first detail_count results or
    # when details=false.
    #
    # Each successful request uses 25 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   q (string): destination free text (city, region, landmark), e.g. "Rome"
    #   checkin (string): check-in date YYYY-MM-DD (pair with checkout; prices appear
    #     only with dates)
    #   checkout (string): check-out date YYYY-MM-DD
    #   adults (integer): number of adults
    #   children (integer): number of children (each taken as 10 years old)
    #   rooms (integer): number of rooms
    #   page (integer): result page, 1-based; page n holds results (n-1)*25+1 .. n*25
    #   details (boolean): true to enrich the top results with full property details
    #   detail_count (integer): how many top results to enrich, 1-5
    #   limit (integer): Rows in one page, 1 to 200 (default 50)
    #   offset (integer): Rows to skip before the page starts (default 0)
    #   fields (string): Row fields to keep in a list answer, comma separated (at most
    #     50). A dot reaches into an object, or into each object of an array (venue.city).
    #     A name no row has is a 400 that lists the fields a row has
    #   cursor (string): pagination.next_cursor of the previous page, sent with the same
    #     other params: the next page of the same stored copy of the list, so a walk never
    #     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    #     for other params is 400 invalid_cursor; a copy that is gone is 410
    #     cursor_expired (start again without cursor)
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def explore(**params)
      get("/explore", params, %w[])
    end

    # One Booking.com property with description, address, guest review score and main
    # photo.
    #
    # The lowest total stay price is given when stay dates are given; it is null without
    # dates or when nothing is available.
    #
    # Each successful request uses 25 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   country (string, required): Booking country code, the part before "/" in a
    #     search result's hotel_id, e.g. "nl"
    #   slug (string, required): Booking property slug, the part after "/" in a search
    #     result's hotel_id, e.g. "hotelmaxadam"
    #   checkin (string): check-in date YYYY-MM-DD (pair with checkout)
    #   checkout (string): check-out date YYYY-MM-DD
    #   adults (integer): number of adults
    #   rooms (integer): number of rooms
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def hotel_by_country_and_slug(**params)
      get("/hotel/{country}/{slug}", params, %w[country slug])
    end

    # Properties Booking.com lists for a destination, in its popularity order, 25 per
    # page.
    #
    # When stay dates are given, each row carries the total stay price. total is how many
    # properties Booking holds for the search.
    #
    # Each successful request uses 25 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   location (string): destination free text (city, region, landmark), e.g.
    #     "Amsterdam"
    #   checkin (string): check-in date YYYY-MM-DD (pair with checkout; prices appear
    #     only with dates)
    #   checkout (string): check-out date YYYY-MM-DD
    #   adults (integer): number of adults
    #   children (integer): number of children (each taken as 10 years old)
    #   rooms (integer): number of rooms
    #   page (integer): result page, 1-based; page n holds results (n-1)*25+1 .. n*25
    #   limit (integer): Rows in one page, 1 to 200 (default 50)
    #   offset (integer): Rows to skip before the page starts (default 0)
    #   fields (string): Row fields to keep in a list answer, comma separated (at most
    #     50). A dot reaches into an object, or into each object of an array (venue.city).
    #     A name no row has is a 400 that lists the fields a row has
    #   cursor (string): pagination.next_cursor of the previous page, sent with the same
    #     other params: the next page of the same stored copy of the list, so a walk never
    #     skips or repeats a row when the cache refreshes or the site reorders. A cursor
    #     for other params is 400 invalid_cursor; a copy that is gone is 410
    #     cursor_expired (start again without cursor)
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def search(**params)
      get("/search", params, %w[])
    end

    # Properties Booking.com holds inside a map area for given stay dates, 100 per page in
    # Booking's popularity order.
    #
    # price_amount is the total for the whole stay. hotel_id (country/slug) works with
    # /hotel, and url carries the dates and guests. `total` is how many properties Booking
    # holds for the area.
    #
    # Each successful request uses 25 credits.
    #
    # An answer is kept up to 6 hours and given again to the same request; `age` (or the
    # `Age` header) says how old it is. Send `max_age` in seconds for a younger one, or
    # `max_age=0` to read the site now.
    #
    # Parameters:
    #   north (string): northern edge of the box, decimal degrees latitude (WGS-84)
    #   south (string): southern edge of the box, decimal degrees latitude
    #   east (string): eastern edge of the box, decimal degrees longitude
    #   west (string): western edge of the box, decimal degrees longitude
    #   lat (string): centre latitude; with lng and radius_km it replaces the box by the
    #     square reaching radius_km from the centre in each direction (each row then has
    #     distance_km from the centre)
    #   lng (string): centre longitude
    #   radius_km (string): half the side of that square, in km (0.1-100)
    #   checkin (string): check-in date YYYY-MM-DD; defaults to 30 days from today
    #   checkout (string): check-out date YYYY-MM-DD; defaults to 2 nights after checkin
    #   adults (integer): number of adults
    #   children (integer): number of children (each taken as 10 years old)
    #   rooms (integer): number of rooms
    #   currency (string): ISO 4217 code for prices, e.g. "USD"; defaults to EUR
    #   page (integer): result page, 1-based; page n holds results (n-1)*100+1 .. n*100
    #   max_age (integer): Serve a stored answer only when it was read at most this many
    #     seconds ago (0 to 86400); older, the site is read again. Without it a stored
    #     answer is served up to the operation's x-maviapi-stored-for seconds old. 0 is
    #     refresh=true. Any other value is 400 invalid_max_age
    def search_map(**params)
      get("/search-map", params, %w[])
    end

    private

    def get(path, params, required)
      params = params.transform_keys(&:to_s)
      missing = required.find { |name| params[name].nil? }
      raise ArgumentError, "missing required parameter: #{missing}" if missing

      query = {}
      params.each do |name, value|
        next if value.nil?

        token = "{#{name}}"
        if path.include?(token)
          path = path.sub(token, URI.encode_www_form_component(value.to_s).gsub("+", "%20"))
        else
          query[name] = value.to_s
        end
      end
      uri = URI(@base_url + path)
      uri.query = URI.encode_www_form(query) unless query.empty?
      request = Net::HTTP::Get.new(uri)
      request["Authorization"] = "Bearer #{@api_key}"
      request["Accept"] = "application/json"
      request["User-Agent"] = "booking-unofficial-sdk/0.1.0 (ruby)"
      response = Net::HTTP.start(uri.hostname, uri.port, use_ssl: uri.scheme == "https", read_timeout: @timeout) do |http|
        http.request(request)
      end
      data = begin
        JSON.parse(response.body.to_s)
      rescue JSON::ParserError
        nil
      end
      return data if response.is_a?(Net::HTTPSuccess)

      detail = data.is_a?(Hash) ? data : {}
      raise ApiError.new(response.code.to_i, detail["error"] || "http_error", detail["message"] || response.body.to_s[0, 200])
    end
  end
end
