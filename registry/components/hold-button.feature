Feature: HoldButton
  The action runs after the button was held for the whole duration, with the pointer or with Space or Enter.
  Letting go early, or a plain click, asks first and a second press confirms. Moving off the button or
  losing focus cancels without a trace.

  Background:
    Given the HoldButton with:
      """
      { "props": { "duration": 300 }, "text": "Delete all" }
      """

  Scenario: The button says that it must be held
    Then there is a button named "Delete all Press and hold to confirm, or press twice."

  Scenario: A pointer press without a click does nothing
    When I press the pointer on the button "Delete all Press and hold to confirm, or press twice."
    And I wait 100 ms
    And I release the pointer
    And I wait 400 ms
    Then "confirm" is not reported
    And the button "Delete all Press and hold to confirm, or press twice." has "data-state" set to "idle"

  Scenario: Holding for the whole duration confirms once
    When I hold the button "Delete all Press and hold to confirm, or press twice." for 450 ms
    Then "confirm" is reported 1 time
    And the button "Delete all Press and hold to confirm, or press twice." has "data-state" set to "done"

  Scenario: Moving off the button cancels
    When I press the pointer on the button "Delete all Press and hold to confirm, or press twice."
    And I wait 100 ms
    And the pointer leaves the button "Delete all Press and hold to confirm, or press twice."
    And I wait 400 ms
    Then "confirm" is not reported

  Scenario: Sliding a finger off the button cancels
    When I press the pointer on the button "Delete all Press and hold to confirm, or press twice."
    And I wait 100 ms
    And the finger slides off the button "Delete all Press and hold to confirm, or press twice."
    And I wait 400 ms
    Then "confirm" is not reported
    And the button "Delete all Press and hold to confirm, or press twice." has "data-state" set to "idle"

  Scenario: Holding Space confirms, key repeat does not restart the hold
    When I focus the button "Delete all Press and hold to confirm, or press twice."
    And I hold the key Space for 450 ms
    Then "confirm" is reported 1 time

  Scenario: Holding Enter confirms
    When I focus the button "Delete all Press and hold to confirm, or press twice."
    And I hold the key Enter for 450 ms
    Then "confirm" is reported 1 time

  Scenario: Losing focus while holding cancels
    When I focus the button "Delete all Press and hold to confirm, or press twice."
    And I press and keep holding Space
    And I wait 100 ms
    And focus moves away
    And I wait 400 ms
    Then "confirm" is not reported
    And the button "Delete all Press and hold to confirm, or press twice." has "data-state" set to "idle"

  Scenario: A click without holding asks, a second one confirms
    When I click the button "Delete all Press and hold to confirm, or press twice."
    Then "confirm" is not reported
    And there is a button named "Confirm: Delete all Press and hold to confirm, or press twice."
    When I wait 600 ms
    And I click the button "Confirm: Delete all Press and hold to confirm, or press twice."
    Then "confirm" is reported 1 time

  Scenario: A double click is not an answer
    When I click the button "Delete all Press and hold to confirm, or press twice."
    And I click the button "Confirm: Delete all Press and hold to confirm, or press twice."
    Then "confirm" is not reported
    And there is a button named "Confirm: Delete all Press and hold to confirm, or press twice."

  Scenario: With the keyboard, two short presses confirm too
    When I focus the button "Delete all Press and hold to confirm, or press twice."
    And I hold the key Enter for 50 ms
    Then "confirm" is not reported
    And there is a button named "Confirm: Delete all Press and hold to confirm, or press twice."
    When I wait 600 ms
    And I hold the key Enter for 50 ms
    Then "confirm" is reported 1 time

  Scenario: Leaving the button takes the question back
    When I click the button "Delete all Press and hold to confirm, or press twice."
    And focus moves away
    Then there is a button named "Delete all Press and hold to confirm, or press twice."
    And "confirm" is not reported

  Scenario: Escape takes the question back
    When I click the button "Delete all Press and hold to confirm, or press twice."
    And I press Escape
    Then there is a button named "Delete all Press and hold to confirm, or press twice."

  Scenario: Screen readers hear the question and the confirmation
    When I click the button "Delete all Press and hold to confirm, or press twice."
    Then "Confirm: Delete all" is announced
    When I wait 600 ms
    And I click the button "Confirm: Delete all Press and hold to confirm, or press twice."
    Then "Confirmed: Delete all" is announced

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the HoldButton with:
      """
      {"props": {"duration": 300, "iconStart": "trash"}, "text": "Delete all"}
      """
    Then the button "Delete all Press and hold to confirm, or press twice." shows an icon before its label
