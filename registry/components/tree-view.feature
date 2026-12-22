Feature: TreeView
  The APG tree: one Tab stop; the arrow keys move, open and close; Enter and clicks select.

  Background:
    Given the TreeView with:
      """
      { "props": { "id": "folders", "label": "Folders", "value": "inbox", "items": [ { "value": "inbox", "label": "Inbox" }, { "value": "projects", "label": "Projects", "children": [ { "value": "notes", "label": "Notes" }, { "value": "designs", "label": "Designs" } ] }, { "value": "archive", "label": "Archive" } ] } }
      """

  Scenario: Tab enters on the selected item and leaves the tree
    Given the focus is on a button "Back" outside it
    When I press Tab
    Then the treeitem "Inbox" is focused
    When I press Tab
    Then the treeitem "Inbox" is not focused
    And the treeitem "Projects" is not focused

  Scenario: The arrow keys move, open and move into a branch
    When I focus the treeitem "Inbox"
    And I press ArrowDown
    Then the treeitem "Projects" is focused
    And the treeitem "Projects" has "aria-expanded" set to "false"
    When I press ArrowRight
    Then the treeitem "Projects" has "aria-expanded" set to "true"
    And "toggle" is reported with { "value": "projects", "open": true }
    When I press ArrowRight
    Then the treeitem "Notes" is focused
    When I press ArrowLeft
    Then the treeitem "Projects" is focused
    When I press ArrowLeft
    Then the treeitem "Projects" has "aria-expanded" set to "false"

  Scenario: Enter selects the focused item
    When I focus the treeitem "Archive"
    And I press Enter
    Then the treeitem "Archive" has "aria-selected" set to "true"
    And the treeitem "Inbox" has "aria-selected" set to "false"
    And "change" is reported with "archive"

  Scenario: Space selects too
    When I focus the treeitem "Archive"
    And I press Space
    Then the treeitem "Archive" has "aria-selected" set to "true"

  Scenario: A click selects an item and opens it
    When I click the treeitem "Projects"
    Then the treeitem "Projects" has "aria-selected" set to "true"
    And the treeitem "Projects" has "aria-expanded" set to "true"
    And there is a treeitem named "Notes"

  Scenario: Home, End and typing a letter jump
    When I focus the treeitem "Inbox"
    And I press End
    Then the treeitem "Archive" is focused
    When I press Home
    Then the treeitem "Inbox" is focused
    When I press p
    Then the treeitem "Projects" is focused

  Scenario: Typing a letter finds items inside an open branch
    When I focus the treeitem "Projects"
    And I press ArrowRight
    And I press d
    Then the treeitem "Designs" is focused

  Scenario: Right to left swaps the arrow keys
    Given the page runs right to left
    When I focus the treeitem "Projects"
    And I press ArrowLeft
    Then the treeitem "Projects" has "aria-expanded" set to "true"
    When I press ArrowLeft
    Then the treeitem "Notes" is focused
    When I press ArrowRight
    Then the treeitem "Projects" is focused
    When I press ArrowRight
    Then the treeitem "Projects" has "aria-expanded" set to "false"

  Scenario: Compact changes the look, not the keys
    Given the TreeView with:
      """
      { "props": { "id": "files", "label": "Files", "density": "compact", "value": "src", "items": [ { "value": "src", "label": "src", "children": [ { "value": "index", "label": "index.js" } ] }, { "value": "docs", "label": "docs" } ] } }
      """
    When I focus the treeitem "src"
    And I press ArrowRight
    And I press ArrowRight
    Then the treeitem "index.js" is focused
    When I press Enter
    Then "change" is reported with "index"

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the TreeView with:
      """
      {"props": {"id": "folders-icons", "label": "Folders", "value": "notes", "items": [{"value": "inbox", "label": "Inbox", "iconStart": "bell"}, {"value": "projects", "label": "Projects", "expanded": true, "children": [{"value": "notes", "label": "Notes"}, {"value": "designs", "label": "Designs", "children": [{"value": "logos", "label": "Logos"}, {"value": "icons", "label": "Icons"}]}], "iconStart": "edit"}, {"value": "archive", "label": "Archive", "children": [{"value": "archive-2025", "label": "2025"}], "iconStart": "download"}]}}
      """
    Then the treeitem "Inbox" shows an icon before its label
