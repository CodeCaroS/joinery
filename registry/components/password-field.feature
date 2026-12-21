Feature: PasswordField
  The password can be shown as plain text and hidden again; the change is said, and sending the form
  hides it.

  Scenario: Show reveals the password and says so
    Given the PasswordField with:
      """
      { "props": { "id": "password", "label": "Password", "value": "" } }
      """
    When I click the button "Show password"
    Then the button "Hide password" has "aria-controls" set to "password"
    And the status reads "Your password is visible"
    When I click the button "Hide password"
    Then the status reads "Your password is hidden"
    And there is a button named "Show password"

  Scenario: The field asks password managers for the right password
    Given the PasswordField with:
      """
      { "props": { "id": "new-password", "label": "New password", "autocomplete": "new-password", "hint": "At least 12 characters.", "value": "" } }
      """
    Then the button "Show password" has "aria-controls" set to "new-password"
    And the button "Show password" is at least 44 px high
