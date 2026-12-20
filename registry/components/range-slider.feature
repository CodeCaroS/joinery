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
