Feature: Toast
  A short confirmation in a live region. It goes by itself after a while, and waits while the pointer
  rests on it. There is nothing to press.

  Background:
    Given the Toast with:
      """
      { "props": { "open": false, "message": "Link copied", "duration": 300 } }
      """

  Scenario: The message appears in a live region
    Then the live region is in place and silent
    When the app sets "open" to true
    Then the text "Link copied" is shown
    And there is no button named "Undo"

  Scenario: It goes when the time is up
    When the app sets "open" to true
    And the pointer is away from the toast
    And I wait 450 ms
    Then "expire" is reported 1 time
    And the app's "open" is false

  Scenario: Resting the pointer on it keeps it
    When the app sets "open" to true
    And I hover the toast
    And I wait 450 ms
    Then "expire" is not reported

  Scenario: Without a time limit it stays until it is dismissed
    Given the Toast with:
      """
      { "props": { "open": true, "message": "Link copied", "duration": 0 } }
      """
    When the pointer is away from the toast
    And I wait 450 ms
    Then "expire" is not reported
    When I click the button "Dismiss"
    Then "expire" is reported 1 time
