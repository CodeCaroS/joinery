Feature: Dialog
  The app opens the dialog; it is modal while open. Escape closes it and tells the app,
  so the app's open state never goes stale.

  Background:
    Given the Dialog with:
      """
      { "props": { "id": "confirm", "title": "Remove 3 items?", "open": false }, "text": "They are removed from the queue." }
      """

  Scenario: Closed until the app opens it
    Then the dialog is closed
    When the app sets "open" to true
    Then the dialog is open
    And the dialog is modal
    And there is a dialog named "Remove 3 items?"

  Scenario: Escape closes it and reports close
    When the app sets "open" to true
    And I press Escape
    Then the dialog is closed
    And "close" is reported 1 time
    And the app's "open" is false

  Scenario: The close button closes it and reports close
    When the app sets "open" to true
    And I click the button "Close"
    Then the dialog is closed
    And "close" is reported 1 time
    And the app's "open" is false

  Scenario: The app closes it
    When the app sets "open" to true
    And the app sets "open" to false
    Then the dialog is closed

  Scenario: Focus goes in when it opens, stays in on Tab, and returns to the opener
    Given the focus is on a button "Open" outside it
    When the app sets "open" to true
    Then the focus is inside the dialog
    When I press Tab 6 times
    Then the focus is inside the dialog
    When I press Escape
    Then the button "Open" outside it is focused again

  Scenario: Rendered open, it opens at once
    Given the Dialog with:
      """
      { "props": { "id": "confirm", "title": "Remove 3 items?", "open": true }, "text": "They are removed from the queue." }
      """
    Then the dialog is open

  Scenario: A wide dialog still fits a phone
    Given the window is 320 px wide
    And the Dialog with:
      """
      { "props": { "id": "edit", "title": "Edit habit", "size": "wide", "open": true }, "text": "Name and days" }
      """
    Then the dialog "Edit habit" fits in the window
