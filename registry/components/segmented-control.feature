Feature: SegmentedControl
  A named group of toggle buttons. Exactly one is pressed; choosing another reports the new value
  and moves the pressed state.

  Background:
    Given the SegmentedControl with:
      """
      { "props": { "label": "Theme", "value": "plain",
                   "options": [ { "value": "plain", "label": "plain" }, { "value": "blue", "label": "blue" } ] } }
      """

  Scenario: The group is named and the current option is pressed
    Then there is a group named "Theme"
    And the button "plain" has "aria-pressed" set to "true"
    And the button "blue" has "aria-pressed" set to "false"

  Scenario: Choosing another option
    When I click the button "blue"
    Then "change" is reported with "blue"
    And the button "blue" has "aria-pressed" set to "true"
    And the button "plain" has "aria-pressed" set to "false"

  Scenario: The keyboard works like a click
    When I focus the button "blue"
    And I press Enter
    Then "change" is reported with "blue"

  Scenario: Tab moves between the options and Space chooses
    When I press Tab
    Then the button "plain" is focused
    When I press Tab
    Then the button "blue" is focused
    When I press Space
    Then "change" is reported with "blue"

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the SegmentedControl with:
      """
      {"props": {"label": "View", "value": "list", "options": [{"value": "list", "label": "List", "iconStart": "menu"}, {"value": "calendar", "label": "Calendar", "iconStart": "calendar"}, {"value": "starred", "label": "Starred", "iconStart": "star"}]}}
      """
    Then the button "Calendar" shows an icon before its label
