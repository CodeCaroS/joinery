Feature: ConfirmDialog
  Asks before a serious action. The safe outcome is focused when it opens, so Enter never confirms by
  accident. Each choice is reported once: the risky button confirms, the safe button and Escape cancel.

  Background:
    Given the ConfirmDialog with:
      """
      { "props": { "id": "delete", "title": "Delete notes.txt?", "confirmLabel": "Delete file", "cancelLabel": "Keep file", "open": false },
        "text": "It is removed for good and cannot be restored." }
      """

  Scenario: Opens with the safe outcome focused
    When the app sets "open" to true
    Then there is a dialog named "Delete notes.txt?"
    And the button "Keep file" is focused

  Scenario: The risky button confirms once
    When the app sets "open" to true
    And I click the button "Delete file"
    Then "confirm" is reported 1 time
    And "cancel" is not reported
    And the dialog is closed

  Scenario: The safe button cancels once
    When the app sets "open" to true
    And I click the button "Keep file"
    Then "cancel" is reported 1 time
    And "confirm" is not reported
    And the dialog is closed

  Scenario: Escape cancels
    When the app sets "open" to true
    And I press Escape
    Then "cancel" is reported 1 time
    And the dialog is closed

  Scenario: Focus goes in when it opens, stays in on Tab, and returns to the opener
    Given the focus is on a button "Open" outside it
    When the app sets "open" to true
    Then the focus is inside the dialog
    When I press Tab 6 times
    Then the focus is inside the dialog
    When I press Escape
    Then the button "Open" outside it is focused again

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the ConfirmDialog with:
      """
      {"props": {"id": "delete-icon", "title": "Delete notes.txt?", "confirmLabel": "Delete file", "cancelLabel": "Keep file", "open": true, "iconStart": "trash"}, "text": "It cannot be restored."}
      """
    Then the button "Delete file" shows an icon before its label
