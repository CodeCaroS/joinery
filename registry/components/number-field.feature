Feature: NumberField
  The field is typed into or stepped with − and +, never past min or max, and says the new value after a
  press. Arrow keys step the focused input, so the buttons stay out of the tab order.

  Scenario: The + button steps up and stops at max
    Given the NumberField with:
      """
      { "props": { "id": "guests", "label": "Guests", "value": 11, "min": 1, "max": 12 } }
      """
    When I click the button "Increase Guests"
    Then the app's "value" is 12
    And the status reads "12"
    And the button "Increase Guests" has "aria-disabled" set to "true"
    When I click the button "Increase Guests"
    Then the app's "value" is 12

  Scenario: An empty field starts at min
    Given the NumberField with:
      """
      { "props": { "id": "minutes", "label": "Duration", "value": null, "min": 5, "max": 240, "step": 5, "unit": "min" } }
      """
    When I click the button "Increase Duration"
    Then the app's "value" is 5
    And the status reads "5 min"

  Scenario: Typing updates the app's value
    Given the NumberField with:
      """
      { "props": { "id": "guests", "label": "Guests", "value": 2, "min": 1, "max": 12 } }
      """
    When I type "7" into the spinbutton "Guests"
    Then the app's "value" is 7

  Scenario: Arrow keys step the focused input
    Given the NumberField with:
      """
      { "props": { "id": "weight", "label": "Weight", "value": 2.5, "min": 0, "step": 0.5, "unit": "kg" } }
      """
    When I click the spinbutton "Weight"
    And I press ArrowDown
    Then the app's "value" is 2

  Scenario: The unit is read with the field and the buttons stay out of the tab order
    Given the NumberField with:
      """
      { "props": { "id": "weight", "label": "Weight", "value": 2.5, "min": 0, "step": 0.5, "unit": "kg" } }
      """
    Then the spinbutton "Weight" is described by "kg"
    And the button "Decrease Weight" has "tabindex" set to "-1"
    And the button "Decrease Weight" is at least 44 px high

  Scenario: A disabled field cannot be stepped
    Given the NumberField with:
      """
      { "props": { "id": "guests", "label": "Guests", "value": 2, "min": 1, "max": 12, "disabled": true } }
      """
    Then the button "Increase Guests" has "aria-disabled" set to "true"
    When I click the button "Increase Guests"
    Then the app's "value" is 2

  Scenario: The same value pressed again is said again
    Given the NumberField with:
      """
      { "props": { "id": "guests", "label": "Guests", "value": 2, "min": 1, "max": 12 } }
      """
    When I click the button "Increase Guests"
    And I click the button "Decrease Guests"
    And I click the button "Increase Guests"
    Then the status reads "3"

  Scenario: Each change is reported once, as a number
    Given the NumberField with:
      """
      { "props": { "id": "guests", "label": "Guests", "value": 2, "min": 1, "max": 12 } }
      """
    When I click the button "Increase Guests"
    Then "change" is reported 1 time
    And "change" is reported with 3
    When I type "7" into the spinbutton "Guests"
    Then "change" is reported 2 times
    And "change" is reported with 7

  Scenario: The scroll wheel leaves the number alone
    Given the NumberField with:
      """
      { "props": { "id": "guests", "label": "Guests", "value": 2, "min": 1, "max": 12 } }
      """
    When I focus the spinbutton "Guests"
    And I turn the wheel over the spinbutton "Guests"
    Then "change" is not reported
    And the field "Guests" holds "2"
    When I press ArrowUp
    Then "change" is reported with 3
