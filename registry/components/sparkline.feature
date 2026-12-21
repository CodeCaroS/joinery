Feature: Sparkline
  A word-sized trend line. Screen readers hear its label, not the picture.

  Scenario: The trend is read in words
    Given the Sparkline with:
      """
      { "props": { "values": [12, 15, 14, 26], "label": "Rising from 12 to 26" } }
      """
    Then the text "Rising from 12 to 26" is read
    And screen readers find no img
    And the line starts at the bottom and ends at the top

  Scenario: Without values there is no line
    Given the Sparkline with:
      """
      { "props": { "values": [], "label": "No data yet" } }
      """
    Then screen readers find no img
    And there is no sparkline
