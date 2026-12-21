Feature: Rating
  Stars as a radio group: the arrow keys and clicks choose; the read-only rating is one picture read in words.

  Background:
    Given the Rating with:
      """
      { "props": { "id": "recipe", "label": "Rate this recipe", "value": 3 } }
      """

  Scenario: Clicking a star chooses it
    Then the radio "3" is checked
    When I click the radio "4"
    Then the radio "4" is checked
    And "change" is reported with 4

  Scenario: The arrow keys move the choice
    When I focus the radio "3"
    And I press ArrowRight
    Then the radio "4" is checked
    And "change" is reported with 4

  Scenario: The stars are one Tab stop
    Given the focus is on a button "Back" outside it
    When I press Tab
    Then the radio "3" is focused
    When I press Tab
    Then the radio "4" is not focused

  Scenario: Every star is a large target
    Then the radio "1" is at least 44 px high

  Scenario: The read-only rating is read as one picture
    Given the Rating with:
      """
      { "props": { "readOnly": true, "value": 4.5 } }
      """
    Then there is an img named "4.5 of 5"
    And screen readers find no radios
