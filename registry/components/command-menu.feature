Feature: CommandMenu
  A search field over a list of commands. Typing filters, arrows move the active option while focus stays
  in the field, Enter or a click runs it. Recent commands come first while the search is empty.

  Background:
    Given the CommandMenu with:
      """
      { "props": { "id": "cmd", "open": false, "apple": false, "recent": ["found"],
                   "commands": [ { "id": "queue", "label": "Open queue", "shortcut": "Mod+Shift+L" },
                                 { "id": "found", "label": "Show found text", "keywords": ["results"], "shortcut": "Mod+Shift+F" },
                                 { "id": "theme", "label": "Switch theme" } ] } }
      """

  Scenario: Opens with focus in the search and the recent command first
    When the app sets "open" to true
    Then the combobox "Commands" is focused
    And the option "Show found text" is active
    And the option "Show found text" has "aria-keyshortcuts" set to "Control+Shift+F"

  Scenario: Typing filters, Enter runs the first match
    When the app sets "open" to true
    And I type "theme" into the combobox "Commands"
    Then the option "Switch theme" is active
    And there are 1 options
    When I press Enter
    Then "run" is reported with "theme"
    And the dialog is closed

  Scenario: Enter that confirms an input method's characters runs nothing
    When the app sets "open" to true
    And I type "theme" into the combobox "Commands"
    And I press Enter while an input method is composing
    Then "run" is not reported
    And the dialog is open
    And the option "Switch theme" is active

  Scenario: Keywords and fuzzy letters match too
    When the app sets "open" to true
    And I type "results" into the combobox "Commands"
    Then the option "Show found text" is active
    When I type "opq" into the combobox "Commands"
    Then the option "Open queue" is active

  Scenario: Arrows move the active option and wrap
    When the app sets "open" to true
    And I press ArrowDown
    Then the option "Open queue" is active
    When I press ArrowUp
    And I press ArrowUp
    Then the option "Switch theme" is active

  Scenario: Nothing matches
    When the app sets "open" to true
    And I type "zzz" into the combobox "Commands"
    Then there are 0 options
    And the text "No command found" is shown

  Scenario: A click runs the command
    When the app sets "open" to true
    And I click the option "Open queue"
    Then "run" is reported with "queue"

  Scenario: Escape closes
    When the app sets "open" to true
    And I press Escape
    Then the dialog is closed
    And "close" is reported 1 time

  Scenario: Focus goes in when it opens, stays in on Tab, and returns to the opener
    Given the focus is on a button "Open" outside it
    When the app sets "open" to true
    Then the focus is inside the dialog
    When I press Tab 6 times
    Then the focus is inside the dialog
    When I press Escape
    Then the button "Open" outside it is focused again

  Scenario: Rendered open, it opens at once
    Given the CommandMenu with:
      """
      { "props": { "id": "cmd2", "open": true, "apple": false, "commands": [ { "id": "theme", "label": "Switch theme" } ] } }
      """
    Then the dialog is open

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the CommandMenu with:
      """
      {"props": {"id": "cmd-icon", "open": true, "apple": false, "commands": [{"id": "queue", "label": "Open queue", "iconStart": "★"}, {"id": "theme", "label": "Switch theme", "iconStart": "settings"}]}}
      """
    Then the option "Switch theme" shows an icon before its label
    When I type "open" into the combobox "Commands"
    Then the option "Open queue" is active
