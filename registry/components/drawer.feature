Feature: Drawer
  The app opens the drawer from its menu button; it is modal while open. The close button, Escape and
  a click beside it close it and tell the app, and focus goes back to the menu button.

  Background:
    Given the Drawer with:
      """
      { "props": { "id": "menu", "title": "Menu", "open": false, "items": [{ "href": "/queue", "label": "Queue" }, { "href": "/library", "label": "Library", "current": true }, { "href": "/settings", "label": "Settings" }] } }
      """

  Scenario: Closed until the app opens it
    Then the dialog is closed
    When the app sets "open" to true
    Then the dialog is open
    And the dialog is modal
    And there is a dialog named "Menu"
    And there is a navigation named "Menu"
    And the link "Library" is marked as the current page

  Scenario: The close button closes it and reports close
    When the app sets "open" to true
    Then the drawer has slid in
    When I click the button "Close"
    Then the dialog is closed
    And "close" is reported 1 time
    And the app's "open" is false

  Scenario: A click beside it closes it
    When the app sets "open" to true
    Then the drawer has slid in
    When I click beside the drawer
    Then the dialog is closed
    And "close" is reported 1 time

  Scenario: Focus goes in when it opens, stays in on Tab, and returns to the menu button
    Given the focus is on a button "Open menu" outside it
    When the app sets "open" to true
    Then the focus is inside the dialog
    When I press Tab 6 times
    Then the focus is inside the dialog
    When I press Escape
    Then the dialog is closed
    And the button "Open menu" outside it is focused again

  Scenario: Rendered open, it opens at once
    Given the Drawer with:
      """
      { "props": { "id": "menu", "title": "Menu", "open": true, "items": [{ "href": "/queue", "label": "Queue" }] } }
      """
    Then the dialog is open

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the Drawer with:
      """
      {"props": {"id": "menu-icon", "title": "Menu", "open": true, "items": [{"href": "/queue", "label": "Queue", "iconStart": "home"}, {"href": "/settings", "label": "Settings"}]}}
      """
    Then the link "Queue" shows an icon before its label

  Scenario: Without items it is a panel for details at the end edge
    Given the Drawer with:
      """
      { "props": { "id": "booking", "title": "Ana Weber", "side": "end", "open": false }, "text": "4 people" }
      """
    And the focus is on a button "Ana Weber" outside it
    When the app sets "open" to true
    Then the drawer has slid in
    And there is a dialog named "Ana Weber"
    And there is no navigation
    And the drawer is at the end edge
    When I press Escape
    Then the dialog is closed
    And the button "Ana Weber" outside it is focused again
