Feature: HoldButton
  The action runs only after the button was held for the whole duration, with the pointer or with
  Space or Enter. Letting go early, moving off the button or losing focus cancels without a trace.

  Background:
    Given the HoldButton with:
      """
      { "props": { "duration": 300 }, "text": "Delete all" }
      """

  Scenario: The button says that it must be held
    Then there is a button named "Delete all Press and hold to confirm."

  Scenario: A short press does nothing
    When I press the pointer on the button "Delete all Press and hold to confirm."
    And I wait 100 ms
    And I release the pointer
    And I wait 400 ms
    Then "confirm" is not reported
    And the button "Delete all Press and hold to confirm." has "data-state" set to "idle"

  Scenario: Holding for the whole duration confirms once
    When I hold the button "Delete all Press and hold to confirm." for 450 ms
    Then "confirm" is reported 1 time
    And the button "Delete all Press and hold to confirm." has "data-state" set to "done"

  Scenario: Moving off the button cancels
    When I press the pointer on the button "Delete all Press and hold to confirm."
    And I wait 100 ms
    And the pointer leaves the button "Delete all Press and hold to confirm."
    And I wait 400 ms
    Then "confirm" is not reported

  Scenario: Sliding a finger off the button cancels
    When I press the pointer on the button "Delete all Press and hold to confirm."
    And I wait 100 ms
    And the finger slides off the button "Delete all Press and hold to confirm."
    And I wait 400 ms
    Then "confirm" is not reported
    And the button "Delete all Press and hold to confirm." has "data-state" set to "idle"

  Scenario: Holding Space confirms, key repeat does not restart the hold
    When I focus the button "Delete all Press and hold to confirm."
    And I hold the key Space for 450 ms
    Then "confirm" is reported 1 time

  Scenario: Holding Enter confirms
    When I focus the button "Delete all Press and hold to confirm."
    And I hold the key Enter for 450 ms
    Then "confirm" is reported 1 time

  Scenario: Losing focus while holding cancels
    When I focus the button "Delete all Press and hold to confirm."
    And I press and keep holding Space
    And I wait 100 ms
    And focus moves away
    And I wait 400 ms
    Then "confirm" is not reported
    And the button "Delete all Press and hold to confirm." has "data-state" set to "idle"
