# frozen_string_literal: true

# Writes /events.json: the events page as data, for a VISI app or calendar.
#
# Officers type times as text ("5:00 PM - 6:00 PM CST"), so they are read here
# into real start and end times. As on the events page, "CST" on a summer date
# means Central time. A time that can't be read stays as text (timeText) with
# start and end null, and never stops the build.

require "date"
require "json"

module VisiEvents
  SITE = "https://visiutrgv.org"
  CLOCK = /(\d{1,2})(?::([0-5]\d))?\s*([ap])?\.?(?:m\b\.?)?/i
  TIME = /\A\s*#{CLOCK}(?:\s*(?:-|–|—|to)\s*#{CLOCK})?\s*(?:CST|CDT|CT|Central(?: time)?)?\s*\z/i
  LONGEST = 12 * 60 # minutes; a longer event is more likely a typing mistake

  module_function

  # Minutes after midnight, or nil when it isn't a time on a 12-hour clock.
  def minutes(hour, minute, half)
    hour = hour.to_i
    return nil unless half && hour.between?(1, 12)

    (hour % 12 + (half.downcase == "p" ? 12 : 0)) * 60 + minute.to_i
  end

  # [start, end] in minutes after midnight of the event's day, or nil.
  # In "11 - 1 PM" the start takes the half of the day that puts it before the end.
  def span(text)
    m = TIME.match(text.to_s) or return nil
    unless m[4]
      start = minutes(m[1], m[2], m[3])
      return start && [start, nil]
    end

    finish = minutes(m[4], m[5], m[6]) or return nil
    start = minutes(m[1], m[2], m[3] || m[6]) or return nil
    start = minutes(m[1], m[2], m[6].downcase == "p" ? "a" : "p") if m[3].nil? && start >= finish
    finish += 24 * 60 if finish <= start
    finish - start <= LONGEST ? [start, finish] : nil
  end

  # Jekyll sets the clock to _config.yml's timezone, so this knows summer time.
  def at(day, minutes)
    day += minutes / (24 * 60)
    minutes %= 24 * 60
    Time.new(day.year, day.month, day.day, minutes / 60, minutes % 60, 0).strftime("%Y-%m-%dT%H:%M:%S%:z")
  end

  def text(value)
    value = value.to_s.strip
    value.empty? ? nil : value
  end

  def link(value)
    value = text(value)
    return nil unless value
    return SITE + value if value.start_with?("/") && !value.start_with?("//")

    value.match?(/\A(https?|mailto):/i) ? value : nil
  end

  def day(value)
    Date.iso8601(value.to_s)
  rescue ArgumentError # Date::Error is one too
    nil
  end

  def item(event)
    day = day(event["date"])
    time = text(event["time"])
    start, finish = day && span(time)
    rsvp = link(event["rsvpUrl"])

    {
      "title" => text(event["title"]),
      "date" => day&.iso8601,
      "dateText" => day ? nil : text(event["dateLabel"]),
      "start" => start && at(day, start),
      "end" => finish && at(day, finish),
      "timeText" => time&.gsub(/\bC[SD]T\b/, "Central"),
      "location" => text(event["location"]),
      "description" => text(event["description"]),
      "rsvp" => rsvp && { "label" => text(event["rsvpLabel"]) || "RSVP", "url" => rsvp },
      "info" => link(event["infoUrl"]),
      "image" => link(event["imageSrc"]),
      "imageAlt" => text(event["imageAlt"]),
    }
  end

  # Newest first, like the page's list of previous events; no date yet comes on top.
  def list(events)
    Array(events).grep(Hash).map { |e| item(e) }.select { |e| e["title"] }
      .sort_by { |e| [e["date"] || "9999", e["start"] || "", e["title"]] }.reverse
  end

  class Generator < Jekyll::Generator
    def generate(site)
      events = VisiEvents.list(site.data["events"])
      events.each do |e|
        next if e["start"] || e["timeText"].nil? || e["timeText"] == "TBD"

        Jekyll.logger.warn "events.json:", "can't read the time \"#{e["timeText"]}\" of #{e["title"]}"
      end
      page = Jekyll::PageWithoutAFile.new(site, site.source, "", "events.json")
      page.content = JSON.pretty_generate("timezone" => "America/Chicago", "page" => "#{SITE}/events/", "events" => events)
      # Officers' text is data: never run it as a template or put it in a page layout.
      page.data.merge!("layout" => nil, "render_with_liquid" => false)
      site.pages << page
    end
  end
end
