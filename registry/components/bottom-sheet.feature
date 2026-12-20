Feature: BottomSheet
  A modal sheet at the bottom edge. The close button, Escape and a long swipe down on the bar all close it
  and tell the app; a short, slow pull springs back.

  Background:
    Given the BottomSheet with:
      """
      { "props": { "id": "share", "title": "Share video", "open": false }, "text": "Copy link, send by e-mail." }
      """

  Scenario: Opens when the app says so
    Then the dialog is closed
    When the app sets "open" to true
    Then the dialog is open
    And the dialog is modal
    And there is a dialog named "Share video"

  Scenario: The close button closes it
    When the app sets "open" to true
    Then the sheet has slid in
    When I click the button "Close"
    Then the dialog is closed
    And "close" is reported 1 time
    And the app's "open" is false

  Scenario: Escape closes it
    When the app sets "open" to true
    And I press Escape
    Then the dialog is closed
    And "close" is reported 1 time

  Scenario: A long swipe down closes it
    When the app sets "open" to true
    And I drag the sheet down 600 px slowly
    Then the dialog is closed
    And "close" is reported 1 time

  Scenario: A short, slow pull springs back
    When the app sets "open" to true
    And I drag the sheet down 8 px slowly
    Then the dialog is open
    And "close" is not reported

  Scenario: Focus goes in when it opens, stays in on Tab, and returns to the opener
    Given the focus is on a button "Open" outside it
    When the app sets "open" to true
    Then the focus is inside the dialog
    When I press Tab 6 times
    Then the focus is inside the dialog
    When I press Escape
    Then the button "Open" outside it is focused again

  Scenario: Rendered open, it opens at once
    Given the BottomSheet with:
      """
      { "props": { "id": "share", "title": "Share video", "open": true }, "text": "Copy link, send by e-mail." }
      """
    Then the dialog is open
