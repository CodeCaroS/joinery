Feature: TextField
  The field is found by its visible label, reads its hint and error with it, and keeps the
  app's value in sync while typing.

  Scenario: Label and hint belong to the field
    Given the TextField with:
      """
      { "props": { "id": "links", "label": "Links", "hint": "One per line.", "multiline": true, "value": "" } }
      """
    Then there is a textbox named "Links"
    And the textbox "Links" is described by "One per line."

  Scenario: An error is read with the field and marks it invalid
    Given the TextField with:
      """
      { "props": { "id": "email", "label": "Email", "type": "email", "error": "Enter an address with an @.", "value": "" } }
      """
    Then the textbox "Email" is described by "Enter an address with an @."
    And the textbox "Email" has "aria-invalid" set to "true"

  Scenario: Typing updates the app's value
    Given the TextField with:
      """
      { "props": { "id": "name", "label": "Name", "value": "" } }
      """
    When I type "Caro" into the textbox "Name"
    Then the app's "value" is "Caro"

  Scenario: Clicking the label focuses the field
    Given the TextField with:
      """
      { "props": { "id": "name", "label": "Name", "value": "" } }
      """
    When I click the label "Name"
    Then the textbox "Name" is focused

  Scenario: A short field is as wide as its expected input
    Given the TextField with:
      """
      { "props": { "id": "cvc", "label": "Security code", "inputmode": "numeric", "width": "xs", "value": "" } }
      """
    Then the textbox "Security code" is at most 120 px wide

  Scenario: A width step never makes the field wider than a phone
    Given the window is 320 px wide
    And the TextField with:
      """
      { "props": { "id": "city", "label": "City", "width": "m", "value": "" } }
      """
    Then the textbox "City" fits in the window

  Scenario: A prefix is read with the field and typing still works
    Given the TextField with:
      """
      { "props": { "id": "price", "label": "Price", "prefix": "€", "hint": "Without cents.", "value": "" } }
      """
    Then the textbox "Price" is described by "€ Without cents."
    When I type "12" into the textbox "Price"
    Then the app's "value" is "12"

  Scenario: The clear button empties the field and puts focus back
    Given the TextField with:
      """
      { "props": { "id": "q", "label": "Search", "type": "search", "clearLabel": "Clear {label}", "value": "chairs" } }
      """
    When I click the button "Clear Search"
    Then the app's "value" is ""
    And the searchbox "Search" is focused
    And there is no button named "Clear Search"

  Scenario: The clear button appears once there is text
    Given the TextField with:
      """
      { "props": { "id": "q", "label": "Search", "type": "search", "suffix": "in all notes", "clearLabel": "Clear {label}", "value": "" } }
      """
    Then there is no button named "Clear Search"
    When I type "lamp" into the searchbox "Search"
    Then there is a button named "Clear Search"

  Scenario: A read-only field has no clear button
    Given the TextField with:
      """
      { "props": { "id": "q", "label": "Search", "clearLabel": "Clear {label}", "value": "chairs", "readOnly": true } }
      """
    Then there is no button named "Clear Search"

  Scenario: Names keep apostrophes, hyphens, accents and other scripts
    Given the TextField with:
      """
      { "props": { "id": "full-name", "label": "Full name", "autocomplete": "name", "value": "" } }
      """
    When I type "Siân O'Brien-Nguyễn 王秀英" into the textbox "Full name"
    Then the app's "value" is "Siân O'Brien-Nguyễn 王秀英"
    And the textbox "Full name" has no "pattern"

  Scenario: An email field asks for the email keyboard and the saved address
    Given the TextField with:
      """
      { "props": { "id": "email-address", "label": "Email address", "type": "email", "autocomplete": "email", "value": "" } }
      """
    Then the textbox "Email address" has "type" set to "email"
    And the textbox "Email address" has "autocomplete" set to "email"
    When I type "Caro@Example.org" into the textbox "Email address"
    Then the app's "value" is "Caro@Example.org"
