Feature: Disclosure
  A native details element: the summary opens and closes it, by pointer and by keyboard.

  Background:
    Given the Disclosure with:
      """
      { "props": { "summary": "What is read" }, "text": "Speech and on-screen text." }
      """

  Scenario: Clicking the summary opens and closes it
    Then the disclosure "What is read" is closed
    When I click the summary "What is read"
    Then the disclosure "What is read" is open
    When I click the summary "What is read"
    Then the disclosure "What is read" is closed
    And "toggle" is reported with false

  Scenario: Enter on the summary opens it
    When I focus the summary "What is read"
    And I press Enter
    Then the disclosure "What is read" is open

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the Disclosure with:
      """
      {"props": {"summary": "What is read", "iconStart": "info"}, "text": "Speech and on-screen text."}
      """
    Then the summary "What is read" shows an icon before its label
