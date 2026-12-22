Feature: Popover
  A layer that opens from its button and leaves the page usable. Escape or a click beside it closes it,
  focus goes back to the button, and the app hears close.

  Background:
    Given the Popover with:
      """
      { "props": { "id": "filters", "label": "Filters", "open": false }, "text": "Show only finished videos." }
      """

  Scenario: The button opens it, Escape closes it and focus goes back
    Then the popover is closed
    When I click the button "Filters"
    Then the popover is open
    And the text "Show only finished videos." is shown
    When I press Escape
    Then the popover is closed
    And "close" is reported 1 time
    And the button "Filters" is focused

  Scenario: The button closes it again
    When I click the button "Filters"
    And I click the button "Filters"
    Then the popover is closed
    And "close" is reported 1 time

  Scenario: A click beside it closes it and the page stays usable
    Given the focus is on a button "Elsewhere" outside it
    When I click the button "Filters"
    Then the popover is open
    And the popover is not modal
    When I click the button "Elsewhere" outside it
    Then the popover is closed
    And "close" is reported 1 time

  Scenario: The app opens and closes it
    When the app sets "open" to true
    Then the popover is open
    When the app sets "open" to false
    Then the popover is closed
    And the app's "open" is false

  Scenario: Rendered open, it opens at once
    Given the Popover with:
      """
      { "props": { "id": "filters", "label": "Filters", "open": true }, "text": "Show only finished videos." }
      """
    Then the popover is open

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the Popover with:
      """
      {"props": {"id": "filters-icon", "label": "Filters", "iconEnd": "chevron-down"}, "text": "Show only finished videos."}
      """
    Then the button "Filters" shows an icon after its label
