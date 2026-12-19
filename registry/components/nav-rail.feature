Feature: NavRail
  A named navigation landmark. Exactly one link is marked as the current page.

  Background:
    Given the NavRail with:
      """
      { "props": { "label": "Main", "items": [ { "href": "#queue", "label": "Queue", "current": true },
                                               { "href": "#found", "label": "Found" },
                                               { "href": "#settings", "label": "Settings" } ] } }
      """

  Scenario: The rail is a named landmark with visible labels
    Then there is a navigation named "Main"
    And there is a link named "Found"

  Scenario: Only the current page is marked
    Then the link "Queue" is marked as the current page
    And no other link is marked as the current page

  Scenario: Tab reaches the links in reading order
    When I press Tab
    Then the link "Queue" is focused
    When I press Tab
    Then the link "Found" is focused
    When I press Tab
    Then the link "Settings" is focused
