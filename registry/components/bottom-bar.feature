Feature: BottomBar
  A named navigation landmark at the bottom of compact windows. Exactly one link is marked as the current page,
  and every destination is a full touch target.

  Background:
    Given the BottomBar with:
      """
      { "props": { "label": "Main", "items": [ { "href": "#queue", "label": "Queue", "current": true },
                                               { "href": "#found", "label": "Found" },
                                               { "href": "#settings", "label": "Settings" } ] } }
      """

  Scenario: The bar is a named landmark with visible labels
    Then there is a navigation named "Main"
    And there is a link named "Found"

  Scenario: Only the current page is marked
    Then the link "Queue" is marked as the current page
    And no other link is marked as the current page

  Scenario: Destinations are touch targets in reading order
    Then the link "Settings" is at least 44 px high
    When I press Tab
    Then the link "Queue" is focused
    When I press Tab
    Then the link "Found" is focused

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the BottomBar with:
      """
      {"props": {"label": "Main", "items": [{"href": "/", "label": "Queue", "current": true, "icon": "home"}, {"href": "/found", "label": "Found", "icon": "star"}, {"href": "/search", "label": "Search", "icon": "search"}, {"href": "/settings", "label": "Settings", "icon": "settings"}]}}
      """
    Then the link "Queue" shows an icon above its label
