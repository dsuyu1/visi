# Run from jekyll/: ruby _test/events_json_test.rb
ENV["TZ"] = "America/Chicago" # Jekyll does this from _config.yml
require "jekyll"
require "minitest/autorun"
require_relative "../_plugins/events_json"

class EventsJsonTest < Minitest::Test
  def times(date, time)
    VisiEvents.item("title" => "x", "date" => date, "time" => time).values_at("start", "end")
  end

  def test_times_officers_type
    winter = "2026-12-12"
    {
      "8 AM - 12 PM CST" => %w[08:00 12:00],
      "5:00 PM - 6:00 PM CST" => %w[17:00 18:00],
      "5:15 PM CST" => ["17:15", nil],
      "6–8 pm" => %w[18:00 20:00],
      "11 - 1 PM Central" => %w[11:00 13:00],
      "10:30 a.m. to 11:45 a.m. CT" => %w[10:30 11:45],
      "12 AM" => ["00:00", nil],
      "12 PM" => ["12:00", nil],
    }.each do |typed, (from, to)|
      assert_equal ["#{winter}T#{from}:00-06:00", to && "#{winter}T#{to}:00-06:00"], times(winter, typed), typed
    end
  end

  def test_summer_dates_use_summer_time_even_when_typed_cst
    assert_equal ["2026-07-15T09:00:00-05:00", nil], times("2026-07-15", "9:00 AM CST")
  end

  def test_past_midnight_ends_the_next_day
    assert_equal ["2026-12-31T22:00:00-06:00", "2027-01-01T01:00:00-06:00"], times("2026-12-31", "10 PM - 1 AM")
  end

  def test_what_it_cannot_read_stays_text
    ["TBD", "", nil, "evening", "25 PM", "9", "9 - 10", "5 PM EST", "9 PM - 5 PM", "5 PM and 7 PM", "5:75 PM"].each do |typed|
      assert_equal [nil, nil], times("2026-12-12", typed), typed.inspect
    end
    assert_equal "evening", VisiEvents.item("title" => "x", "date" => "2026-12-12", "time" => "evening")["timeText"]
    assert_equal [nil, nil], times("2026-02-30", "5 PM")
    assert_equal [nil, nil], times("9" * 500, "5 PM")
  end

  def test_links_and_missing_fields
    e = VisiEvents.item("title" => "x", "dateLabel" => "Fall 2027", "rsvpUrl" => "https://a.example/r", "infoUrl" => "javascript:alert(1)", "imageSrc" => "/events/x.png")
    assert_equal "Fall 2027", e["dateText"]
    assert_equal({ "label" => "RSVP", "url" => "https://a.example/r" }, e["rsvp"])
    assert_nil e["info"]
    assert_equal "https://visiutrgv.org/events/x.png", e["image"]
    assert_nil VisiEvents.link("//evil.example/x")
  end

  def test_order_and_bad_records
    list = VisiEvents.list([{ "title" => "old", "date" => "2026-01-01" }, nil, "junk", { "date" => "2026-01-02" }, { "title" => "soon" }, { "title" => "new", "date" => "2026-02-01" }])
    assert_equal %w[soon new old], list.map { |e| e["title"] }
    assert_equal [], VisiEvents.list(nil)
  end
end
