Feature: Tooltip
  Describes its trigger. Hover waits for the delay; keyboard focus shows it at once; on touch a long press shows it; Escape and leaving hide it.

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

  Scenario: The pointer can move onto the tooltip without it going
    When I hover the button "Copy"
    And I wait 300 ms
    And I hover the tooltip
    And I wait 300 ms
    Then the tooltip is shown

  Scenario: Keyboard focus shows it at once, Escape hides it
    When I press Tab
    Then the tooltip is shown
    When I press Escape
    Then the tooltip is hidden
    And the button "Copy" is focused

  Scenario: On touch a long press shows it, and it goes after a moment
    When I hold the button "Copy" with a finger for 600 ms
    Then the tooltip is shown
    When I wait 1700 ms
    Then the tooltip is hidden

  Scenario: A short tap does not show it
    When I hold the button "Copy" with a finger for 100 ms
    And I wait 600 ms
    Then the tooltip is hidden
