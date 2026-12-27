Feature: AppBar
  The page header: skip link first, the name linking home, the main navigation with the current page marked.

  Background:
    Given the AppBar with:
      """
      { "props": { "title": "unsaid", "items": [ { "href": "#queue", "label": "Queue", "current": true },
                                                 { "href": "#library", "label": "Library" } ] } }
      """

  Scenario: Skip link first, then home
    Then the first link is "Skip to content"
    And the link "Skip to content" leads to "#main"
    And there is a link named "unsaid"
    And there is a banner

  Scenario: The navigation is named and marks the current page
    Then there is a navigation named "Main"
    And the link "Queue" is marked as the current page
    And no other link is marked as the current page

  Scenario: Destinations are full touch targets
    Given the window is 400 px wide
    Then the link "Library" is at least 44 px high

  Scenario: No skip link when asked
    Given the AppBar with:
      """
      { "props": { "title": "joinery", "skipTo": null } }
      """
    Then there is no link named "Skip to content"
    And there is a link named "joinery"

  Scenario: Tab goes skip link, home, then the navigation
    When I focus the link "Skip to content"
    And I press Tab
    Then the link "unsaid" is focused
    When I press Tab
    Then the link "Queue" is focused

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the AppBar with:
      """
      {"props": {"title": "unsaid", "items": [{"href": "/", "label": "Queue", "current": true, "iconStart": "home"}, {"href": "/library", "label": "Library", "iconStart": "search"}, {"href": "/settings", "label": "Settings", "iconStart": "settings"}]}}
      """
    Then the link "Queue" shows an icon before its label

  Scenario: With a BottomBar the phone has no second navigation at the top
    Given the AppBar with:
      """
      { "props": { "title": "unsaid", "withBottomBar": true, "items": [ { "href": "/", "label": "Videos" } ] } }
      """
    And the window is 800 px wide
    Then there is a link named "Videos"
    Given the window is 320 px wide
    Then there is no link named "Videos"
    And there is a link named "unsaid"
