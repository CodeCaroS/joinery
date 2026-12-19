Feature: StatusTag
  The state is always named in words; color and the pulsing dot only repeat it.

  Scenario: The state is readable as text
    Given the StatusTag with:
      """
      { "props": { "state": "failed" }, "text": "failed" }
      """
    Then the text "failed" is shown
