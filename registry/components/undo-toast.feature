Feature: UndoToast
  The action has already happened. The toast says what, offers Undo for a while and then lets the action stand.
  The window pauses while the pointer rests on the toast.

  Background:
    Given the UndoToast with:
      """
      { "props": { "open": false, "message": "Moved 3 videos to the archive", "duration": 300 } }
      """

  Scenario: The message appears in a live region
    Then the live region is in place and silent
    When the app sets "open" to true
    Then the text "Moved 3 videos to the archive" is shown
    And there is a button named "Undo"

  Scenario: Undo takes it back
    When the app sets "open" to true
    And I click the button "Undo"
    Then "undo" is reported 1 time
    And the app's "open" is false
    When I wait 400 ms
    Then "expire" is not reported

  Scenario: The window ends and the action stands
    When the app sets "open" to true
    And the pointer is away from the toast
    And I wait 450 ms
    Then "expire" is reported 1 time
    And the app's "open" is false
    And there is no button named "Undo"

  Scenario: Hovering pauses the window
    When the app sets "open" to true
    And I hover the button "Undo"
    And I wait 450 ms
    Then "expire" is not reported

  Scenario: With the keyboard, Undo works and gives focus back to where it came from
    Given the focus is on a button "Archive" outside it
    When the app sets "open" to true
    And I press Tab
    Then the button "Undo" is focused
    When I press Enter
    Then "undo" is reported 1 time
    And the button "Archive" outside it is focused again

  Scenario: The undo shortcut works from anywhere, without reaching the button
    Given the focus is on a button "Archive" outside it
    When the app sets "open" to true
    And I press the undo shortcut
    Then "undo" is reported 1 time
    And the app's "open" is false
    And the button "Archive" outside it is focused again

  Scenario: Without a time limit it stays until it is dismissed
    Given the UndoToast with:
      """
      { "props": { "open": true, "message": "Moved 3 videos to the archive", "duration": 0 } }
      """
    When the pointer is away from the toast
    And I wait 450 ms
    Then "expire" is not reported
    When I click the button "Dismiss"
    Then "expire" is reported 1 time
