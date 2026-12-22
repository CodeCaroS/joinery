Feature: ToastStack
  Several confirmations at once in one live region: at most max show, the rest wait, and each goes by
  itself after its time.

  Scenario: At most three show, the fourth waits
    Given the ToastStack with:
      """
      { "props": { "duration": 5000, "toasts": [ { "id": "a", "message": "First" }, { "id": "b", "message": "Second" },
                   { "id": "c", "message": "Third" }, { "id": "d", "message": "Fourth" } ] } }
      """
    Then the toast "Third" is shown
    And the toast "Fourth" is waiting

  Scenario: When the time is up the toasts go and the waiting one shows
    Given the ToastStack with:
      """
      { "props": { "duration": 300, "max": 1, "toasts": [ { "id": "a", "message": "First" }, { "id": "b", "message": "Second" } ] } }
      """
    When the pointer is away from the toast
    And I wait 450 ms
    Then "expire" is reported 1 time
    And the toast "Second" is shown
    And the toast "First" is gone

  Scenario: Resting the pointer on a toast keeps it
    Given the ToastStack with:
      """
      { "props": { "duration": 300, "toasts": [ { "id": "a", "message": "First" } ] } }
      """
    When I hover the toast
    And I wait 450 ms
    Then "expire" is not reported
    And the toast "First" is shown

  Scenario: Without a time limit each toast stays until it is dismissed
    Given the ToastStack with:
      """
      { "props": { "duration": 0, "toasts": [ { "id": "a", "message": "First" }, { "id": "b", "message": "Second" } ] } }
      """
    When the pointer is away from the toast
    And I wait 450 ms
    Then "expire" is not reported
    When I click the button "Dismiss: First"
    Then "expire" is reported with "a"
    And the toast "Second" is shown
