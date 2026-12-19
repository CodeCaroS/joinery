Feature: SkipLink
  The first link on a page. It waits off screen until the keyboard reaches it,
  then shows itself and leads to the main content.

  Background:
    Given the SkipLink with:
      """
      { "props": {} }
      """

  Scenario: It leads to the main content
    Then there is a link named "Skip to content"
    And the link "Skip to content" leads to "#main"

  Scenario: Off screen until focused, then visible
    Then the link "Skip to content" is off screen
    When I focus the link "Skip to content"
    Then the link "Skip to content" is on screen

  Scenario: Another target and text
    Given the SkipLink with:
      """
      { "props": { "target": "results", "label": "Skip to results" } }
      """
    Then the link "Skip to results" leads to "#results"
