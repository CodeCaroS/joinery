Feature: RangeSlider
  Native range inputs on one track. Two thumbs cannot pass each other, each says its value with the unit,
  and the values are written out below.

  Background:
    Given the RangeSlider with:
      """
      { "props": { "label": "Price", "value": [20, 80], "min": 0, "max": 200, "step": 5, "format": "{value} €" } }
      """

  Scenario: Each thumb is a named slider with its value in words
    Then there is a slider named "Minimum"
    And there is a slider named "Maximum"
    And the slider "Minimum" reads "20 €"
    And the text "20 € to 80 €" is shown

  Scenario: Arrow keys move a thumb by one step
    When I focus the slider "Maximum"
    And I press ArrowRight
    Then the slider "Maximum" is at 85
    And "change" is reported with [20, 85]
    And the slider "Maximum" reads "85 €"

  Scenario: The low thumb stops at the high one
    When I drag the slider "Minimum" to 150
    Then the slider "Minimum" is at 80
    And "change" is reported with [80, 80]

  Scenario: The high thumb stops at the low one
    When I drag the slider "Maximum" to 5
    Then the slider "Maximum" is at 20

  Scenario: Both thumbs are in the tab order, low first
    When I focus the slider "Minimum"
    And I press Tab
    Then the slider "Maximum" is focused

  Scenario: The thumbs are large enough to hit
    Then the slider "Minimum" is at least 24 px high

  Scenario: When both thumbs meet at the top, the pointer can still move the low one
    Given the RangeSlider with:
      """
      { "props": { "label": "Price", "value": [200, 200], "min": 0, "max": 200, "step": 5, "format": "{value} €" } }
      """
    Then a press at the end of the track reaches the slider "Minimum"

  Scenario: A tap on the track moves the nearest thumb there, without dragging
    When I tap the slider track at 75 percent
    Then the slider "Maximum" is at 150
    And "change" is reported with [20, 150]
    And the slider "Maximum" reads "150 €"
    And the slider "Maximum" is focused
    When I tap the slider track at 5 percent
    Then the slider "Minimum" is at 10
    And "change" is reported with [10, 150]
    And the text "10 € to 150 €" is shown

  Scenario: A tap on the track follows right to left
    Given the page runs right to left
    When I tap the slider track at 75 percent
    Then the slider "Maximum" is at 150

  Scenario: With one thumb a tap sets the value
    Given the RangeSlider with:
      """
      { "props": { "label": "Volume", "value": 40 } }
      """
    When I tap the slider track at 90 percent
    Then the slider "Volume" is at 90
    And "change" is reported with 90

  Scenario: A tap on a disabled slider changes nothing
    Given the RangeSlider with:
      """
      { "props": { "label": "Volume", "value": 40, "disabled": true } }
      """
    When I tap the slider track at 90 percent
    Then the slider "Volume" is at 40
    And "change" is not reported
