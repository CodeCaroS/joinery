Feature: CopyButton
  Pressing it puts the value on the clipboard and says so beside the button for a moment. When the
  browser refuses, it says how to copy by hand, and that stays.

  Background:
    Given the CopyButton with:
      """
      { "props": { "value": "https://example.com/v/42" }, "text": "Copy link" }
      """

  Scenario: It copies the value and says so
    Given the clipboard works
    When I click the button "Copy link"
    Then the clipboard holds "https://example.com/v/42"
    And the status reads "Copied"
    And "copy" is reported with "https://example.com/v/42"
    And there is a button named "Copy link"

  Scenario: The confirmation goes after a moment
    Given the clipboard works
    When I click the button "Copy link"
    And I wait 2200 ms
    Then the status reads ""

  Scenario: A refused copy says how to copy by hand
    Given the clipboard is blocked
    When I click the button "Copy link"
    Then the status reads "Could not copy. Select the text and press Ctrl+C."
    And "copy" is not reported

  Scenario: Enter copies too
    Given the clipboard works
    When I focus the button "Copy link"
    And I press Enter
    Then the clipboard holds "https://example.com/v/42"

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the CopyButton with:
      """
      {"props": {"value": "https://example.com/v/42", "iconStart": "copy"}, "text": "Copy link"}
      """
    Then the button "Copy link" shows an icon before its label
