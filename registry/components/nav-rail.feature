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

  Scenario: A javascript: URL from data never becomes a link
    Given the NavRail with:
      """
      { "props": { "label": "Main", "items": [ { "href": "/", "label": "Queue", "current": true },
                                               { "href": " JavaScript:alert(1)", "label": "Prize" } ] } }
      """
    Then there is a link named "Queue"
    And there is no link named "Prize"
    And the text "Prize" is shown

  Scenario: Tab reaches the links in reading order
    When I press Tab
    Then the link "Queue" is focused
    When I press Tab
    Then the link "Found" is focused
    When I press Tab
    Then the link "Settings" is focused

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the NavRail with:
      """
      {"props": {"label": "Main", "items": [{"href": "/", "label": "Queue", "current": true, "icon": "home"}, {"href": "/found", "label": "Found", "icon": "search"}, {"href": "/settings", "label": "Settings", "icon": "settings"}]}}
      """
    Then the link "Queue" shows an icon above its label
