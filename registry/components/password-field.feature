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

  Scenario: Show turns the dots into text and back
    Given the PasswordField with:
      """
      { "props": { "id": "password", "label": "Password", "value": "" } }
      """
    Then the field "Password" hides what is typed
    When I click the button "Show password"
    Then the field "Password" shows what is typed
    When I click the button "Hide password"
    Then the field "Password" hides what is typed

  Scenario: Sending the form hides the password again
    Given the PasswordField with:
      """
      { "props": { "id": "password", "label": "Password", "value": "" } }
      """
    When I click the button "Show password"
    And the form around it is sent
    Then the field "Password" hides what is typed
    And there is a button named "Show password"

  Scenario: The button works with the keyboard and the password stays
    Given the PasswordField with:
      """
      { "props": { "id": "password", "label": "Password" } }
      """
    When I type "sesame" into the field "Password"
    And I press Tab
    Then the button "Show password" is focused
    When I press Enter
    Then the field "Password" shows what is typed
    And the field "Password" holds "sesame"
    When I press Space
    Then the field "Password" hides what is typed
    And the field "Password" holds "sesame"
