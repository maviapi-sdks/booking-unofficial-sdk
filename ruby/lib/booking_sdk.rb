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

    # Trip-planner combo: search a destination and enrich the top results with full
    # property details in one call.
    #
    # Each successful request uses 10 credits.
    #
    # Parameters:
    #   q (string, required): Destination free-text (alias location/ss)
    #   checkin (string)
    #   checkout (string)
    #   adults (integer)
    #   children (integer)
    #   rooms (integer)
    #   page (integer)
    #   details (boolean): Enrich the top results with full property details. One of:
    #     true, false
    #   detail_count (integer): How many top results to enrich (1-5)
    #   limit (integer)
    #   offset (integer)
    #   refresh (boolean)
    #   undefined (string)
    #   undefined (string)
    #   undefined (string)
    def explore(**params)
      get("/explore", params, %w[q])
    end

    # Fetch a single property's details: name, description, address, review score and stay
    # price.
    #
    # Each successful request uses 10 credits.
    #
    # Parameters:
    #   country (string, required): Booking country code from a search result's hotel_id
    #     (path param)
    #   slug (string, required): Booking property slug from a search result's hotel_id
    #     (path param)
    #   checkin (string): Check-in date YYYY-MM-DD
    #   checkout (string): Check-out date YYYY-MM-DD
    #   adults (integer)
    #   rooms (integer)
    #   refresh (boolean)
    #   undefined (string)
    def hotel_by_country_and_slug(**params)
      get("/hotel/{country}/{slug}", params, %w[country slug])
    end

    # Search accommodations by location and optional stay dates; returns properties with
    # price, star class, review score and distance.
    #
    # Each successful request uses 10 credits.
    #
    # Parameters:
    #   location (string, required): Destination free-text (city, region, landmark).
    #     Alias: ss, q
    #   checkin (string): Check-in date YYYY-MM-DD (pair with checkout; pricing only
    #     appears with dates)
    #   checkout (string): Check-out date YYYY-MM-DD
    #   adults (integer): Number of adults
    #   children (integer): Number of children (default age 10 each)
    #   rooms (integer): Number of rooms
    #   page (integer): Source result page (1-based; each page ~25 properties, maps to
    #     Booking offset (page-1)*25)
    #   limit (integer): Max items to return from the page
    #   offset (integer): Offset within the returned page
    #   refresh (boolean): Bypass and repopulate the cache
    #   undefined (string)
    #   undefined (string)
    #   undefined (string)
    def search(**params)
      get("/search", params, %w[location])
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
