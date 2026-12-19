Feature: Tooltip
  Describes its trigger. Hover waits for the delay; keyboard focus shows it at once; Escape and leaving hide it.

  Background:
    Given the Tooltip with:
      """
      { "props": { "id": "copy-tip", "text": "Copy link", "shortcut": "Mod+C", "apple": false, "delay": 200, "skip": 0 },
        "child": { "tag": "button", "text": "Copy" } }
      """

  Scenario: The trigger is described by the tooltip and carries its shortcut
    Then the button "Copy" is described by the tooltip "Copy link"
    And the button "Copy" has "aria-keyshortcuts" set to "Control+C"

  Scenario: Hover waits for the delay
    When I hover the button "Copy"
    Then the tooltip is hidden
    When I wait 300 ms
    Then the tooltip is shown

  Scenario: Leaving hides it
    When I hover the button "Copy"
    And I wait 300 ms
    And I stop hovering
    Then the tooltip is hidden

  Scenario: Keyboard focus shows it at once, Escape hides it
    When I press Tab
    Then the tooltip is shown
    When I press Escape
    Then the tooltip is hidden
    And the button "Copy" is focused
