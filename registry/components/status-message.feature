Feature: StatusMessage
  A line that is announced when its text changes. Results are polite, errors are alerts. The tone is
  in the symbol and the words, not only the color.

  Scenario: A result is a polite status
    Given the StatusMessage with:
      """
      { "props": { "tone": "ok" }, "text": "Saved 3 videos" }
      """
    Then the status reads "✓Saved 3 videos"
    And the symbol is hidden from screen readers

  Scenario: An error is an alert
    Given the StatusMessage with:
      """
      { "props": { "tone": "error" }, "text": "Could not reach the server" }
      """
    Then the alert reads "!Could not reach the server"

  Scenario: Waiting for a message, it is in place and silent
    Given the StatusMessage with:
      """
      { "props": { "tone": "info" } }
      """
    Then the live region is in place and silent
