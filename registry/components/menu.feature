Feature: Menu
  A button that opens a list of actions. Focus goes into the list, arrow keys and a first letter move,
  Enter or a click picks an item, the menu closes and focus goes back. Disabled items are skipped.
  As a context menu the same list opens on a right click.

  Scenario: The button opens it with focus on the first item
    Given the Menu with:
      """
      { "props": { "id": "file-actions", "label": "Actions", "apple": false, "items": [ { "value": "rename", "label": "Rename", "shortcut": "F2" }, { "value": "duplicate", "label": "Duplicate", "shortcut": "Mod+Shift+U" }, { "value": "share", "label": "Share", "disabled": true }, { "separator": true }, { "value": "delete", "label": "Delete", "danger": true } ] } }
      """
    Then the button "Actions" has "aria-expanded" set to "false"
    When I click the button "Actions"
    Then the popover is open
    And the menuitem "Rename" is focused
    And the button "Actions" has "aria-expanded" set to "true"
    And the menuitem "Duplicate" has "aria-keyshortcuts" set to "Control+Shift+U"

  Scenario: Arrows move, wrap and skip disabled items; Enter picks
    Given the Menu with:
      """
      { "props": { "id": "file-actions", "label": "Actions", "apple": false, "items": [ { "value": "rename", "label": "Rename" }, { "value": "duplicate", "label": "Duplicate" }, { "value": "share", "label": "Share", "disabled": true }, { "separator": true }, { "value": "delete", "label": "Delete", "danger": true } ] } }
      """
    When I focus the button "Actions"
    And I press ArrowDown
    Then the menuitem "Rename" is focused
    When I press ArrowDown
    And I press ArrowDown
    Then the menuitem "Delete" is focused
    When I press ArrowDown
    Then the menuitem "Rename" is focused
    When I press End
    Then the menuitem "Delete" is focused
    When I press Enter
    Then "select" is reported with "delete"
    And the popover is closed
    And the button "Actions" is focused

  Scenario: ArrowUp on the button opens on the last item, a letter jumps
    Given the Menu with:
      """
      { "props": { "id": "file-actions", "label": "Actions", "items": [ { "value": "rename", "label": "Rename" }, { "value": "duplicate", "label": "Duplicate" }, { "value": "delete", "label": "Delete" } ] } }
      """
    When I focus the button "Actions"
    And I press ArrowUp
    Then the menuitem "Delete" is focused
    When I press r
    Then the menuitem "Rename" is focused
    When I press d
    Then the menuitem "Duplicate" is focused
    When I press d
    Then the menuitem "Delete" is focused

  Scenario: Escape closes and gives focus back; a disabled item is never picked
    Given the Menu with:
      """
      { "props": { "id": "file-actions", "label": "Actions", "items": [ { "value": "rename", "label": "Rename" }, { "value": "share", "label": "Share", "disabled": true } ] } }
      """
    When I click the button "Actions"
    And I click the menuitem "Share"
    Then "select" is not reported
    When I press Escape
    Then the popover is closed
    And the button "Actions" is focused
    And the button "Actions" has "aria-expanded" set to "false"

  Scenario: A click picks an item
    Given the Menu with:
      """
      { "props": { "id": "file-actions", "label": "Actions", "items": [ { "value": "rename", "label": "Rename" }, { "value": "delete", "label": "Delete" } ] } }
      """
    When I click the button "Actions"
    And I click the menuitem "Rename"
    Then "select" is reported with "rename"
    And the popover is closed

  Scenario: As a context menu it opens on a right click, with groups
    Given the Menu with:
      """
      { "props": { "id": "row-menu", "label": "Row actions", "context": true, "items": [ { "group": "Edit", "items": [ { "value": "copy", "label": "Copy" }, { "value": "paste", "label": "Paste" } ] }, { "separator": true }, { "value": "remove", "label": "Remove row" } ] }, "text": "Right-click this row." }
      """
    Then there is no button named "Row actions"
    When I right-click the text "Right-click this row."
    Then the popover is open
    And there is a group named "Edit"
    And the menuitem "Copy" is focused
    When I press ArrowUp
    And I press Enter
    Then "select" is reported with "remove"
    And the popover is closed

  Scenario: Shift+F10 on the focused area opens the context menu
    Given the Menu with:
      """
      { "props": { "id": "row-menu", "label": "Row actions", "context": true, "items": [ { "value": "copy", "label": "Copy" }, { "value": "remove", "label": "Remove row" } ] }, "text": "Right-click this row." }
      """
    When I press Tab
    Then the group "Row actions" is focused
    When I press Shift+F10
    Then the popover is open
    And the menuitem "Copy" is focused

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the Menu with:
      """
      {"props": {"id": "file-actions-icons", "label": "Actions", "apple": false, "items": [{"value": "rename", "label": "Rename", "shortcut": "F2", "iconStart": "edit"}, {"value": "duplicate", "label": "Duplicate", "shortcut": "Mod+Shift+U", "iconStart": "copy"}, {"value": "share", "label": "Share", "disabled": true, "iconStart": "share"}, {"separator": true}, {"value": "delete", "label": "Delete", "danger": true, "iconStart": "trash"}], "iconEnd": "chevron-down"}}
      """
    Then the button "Actions" shows an icon after its label
