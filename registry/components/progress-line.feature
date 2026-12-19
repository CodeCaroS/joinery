Feature: ProgressLine
  The bar reports its value to assistive technology, and reports no value while the amount is unknown.

  Scenario: A known value is reported
    Given the ProgressLine with:
      """
      { "props": { "label": "Queue", "value": 40 } }
      """
    Then the progressbar "Queue" reports 40
    And the progressbar "Queue" is filled to 40%
    When the app sets "value" to 75
    Then the progressbar "Queue" reports 75
    And the progressbar "Queue" is filled to 75%

  Scenario: Values outside 0 to 100 are clamped
    Given the ProgressLine with:
      """
      { "props": { "label": "Queue", "value": 140 } }
      """
    Then the progressbar "Queue" reports 100

  Scenario: An unknown amount has no value
    Given the ProgressLine with:
      """
      { "props": { "label": "Loading" } }
      """
    Then the progressbar "Loading" reports no value
    And the progressbar "Loading" has no fill value
