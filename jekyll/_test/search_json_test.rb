# Run from jekyll/ after a build: ruby _test/search_json_test.rb [built site, _site by default]
require "json"
require "minitest/autorun"
SITE = ARGV.shift || "_site"

class SearchJsonTest < Minitest::Test
  LEFT_OUT = %w[/404.html /support/sent/].freeze

  def index = @index ||= JSON.parse(File.read("#{SITE}/search.json"))

  def file(path)
    path = path.split(/[?#]/).first
    SITE + path + (path.end_with?("/") ? "index.html" : "")
  end

  def test_every_row_leads_somewhere
    assert_operator index["rows"].size, :>, 15
    index["rows"].each do |kind, path, title, note, words|
      assert index["kinds"][kind], title
      assert [title, note, words].all?(String), title
      refute_empty title
      next if path.start_with?("https://")

      assert File.exist?(file(path)), "#{title}: no page at #{path}"
      anchor = path[/#(.+)/, 1]
      assert_includes File.read(file(path)), %(id="#{anchor}"), title if anchor
    end
  end

  def test_no_page_is_missing
    pages = Dir["#{SITE}/**/*.html"].map { |f| f.delete_prefix(SITE).delete_suffix("index.html") }
    listed = index["rows"].map { |r| r[1] }
    assert_empty pages - listed - LEFT_OUT
  end

  def test_starts_with_five_pages
    assert_equal %w[/join/ /events/ /newsletter/ /about/ /support/], index["start"].map { |i| index["rows"][i][1] }
  end
end
