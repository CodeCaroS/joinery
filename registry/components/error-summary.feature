Feature: ErrorSummary
  After a failed submit, the problems of the whole form as links at the top of the page. It takes focus
  when it appears, and a link takes focus to its field.

  Scenario: It appears with focus and names every problem
    Given the ErrorSummary with:
      """
      { "props": { "id": "signup-errors", "errors": [ { "field": "email", "text": "Enter an email address" }, { "field": "phone", "text": "Enter a phone number, like 01632 960 001" } ] } }
      """
    Then the group "There is a problem" is focused
    And the link "Enter an email address" leads to "#email"
    And the link "Enter a phone number, like 01632 960 001" leads to "#phone"

  Scenario: A link focuses its field
    Given the ErrorSummary with:
      """
      { "props": { "id": "signup-errors", "errors": [ { "field": "email", "text": "Enter an email address" } ] } }
      """
    And the page has a text field "Email" with the id "email" outside it
    When I click the link "Enter an email address"
    Then the text field "Email" outside it is focused

  Scenario: Without errors there is nothing
    Given the ErrorSummary with:
      """
      { "props": { "id": "signup-errors", "errors": [] } }
      """
    Then there is no group named "There is a problem"

  Scenario: With the keyboard, Tab reaches a link and Enter focuses its field
    Given the ErrorSummary with:
      """
      { "props": { "id": "signup-errors", "errors": [ { "field": "email", "text": "Enter an email address" } ] } }
      """
    And the page has a text field "Email" with the id "email" outside it
    When I press Tab
    Then the link "Enter an email address" is focused
    When I press Enter
    Then the text field "Email" outside it is focused

  Scenario: Another failed submit moves focus back to it
    Given the ErrorSummary with:
      """
      { "props": { "id": "signup-errors", "attempt": 1, "errors": [ { "field": "email", "text": "Enter an email address" } ] } }
      """
    And the focus is on a button "Continue" outside it
    When the app sets "attempt" to 2
    Then the group "There is a problem" is focused
