Feature: FilterBar
  A named region for the filters, with the result count as a status message. Sticky, it tells the
  page its height, so focused elements scroll into view below it.

  Scenario: The result count is announced
    Given the FilterBar with:
      """
      { "props": { "result": "24 of 130 videos" } }
      """
    Then there is a region named "Filters"
    And the status reads "24 of 130 videos"

  Scenario: Sticky, it reports its height to the page
    Given the FilterBar with:
      """
      { "props": { "result": "24 of 130 videos", "sticky": true } }
      """
    Then the page knows the filter bar's height
