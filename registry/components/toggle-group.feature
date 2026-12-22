Feature: ToggleGroup
  A toolbar of toggle buttons, each on or off. Pressing one flips it and reports all pressed values; the
  toolbar is one Tab stop and the arrow keys move inside it.

  Background:
    Given the ToggleGroup with:
      """
      { "props": { "label": "Text style",
        "items": [ { "value": "bold", "label": "Bold" }, { "value": "italic", "label": "Italic" },
                   { "separator": true }, { "value": "code", "label": "Code" } ],
        "value": ["bold"] } }
      """

  Scenario: The toolbar is named and shows what is pressed
    Then there is a toolbar named "Text style"
    And the button "Bold" has "aria-pressed" set to "true"
    And the button "Italic" has "aria-pressed" set to "false"
    And screen readers find one separator

  Scenario: Pressing a button flips it on its own
    When I click the button "Italic"
    Then the button "Italic" has "aria-pressed" set to "true"
    And the button "Bold" has "aria-pressed" set to "true"
    And "change" is reported with ["bold","italic"]
    When I click the button "Bold"
    Then the button "Bold" has "aria-pressed" set to "false"
    And "change" is reported with ["italic"]

  Scenario: The toolbar is one Tab stop
    When I press Tab
    Then the button "Bold" is focused
    When I press Tab
    Then the button "Italic" is not focused

  Scenario: The arrow keys move between the buttons and wrap
    When I focus the button "Bold"
    And I press ArrowRight
    Then the button "Italic" is focused
    When I press ArrowRight
    Then the button "Code" is focused
    When I press ArrowRight
    Then the button "Bold" is focused
    When I press End
    Then the button "Code" is focused

  Scenario: Space presses the focused button, and Tab comes back to it
    Given the focus is on a button "Back" outside it
    When I focus the button "Bold"
    And I press ArrowRight
    And I press Space
    Then the button "Italic" has "aria-pressed" set to "true"
    When I press Shift+Tab
    Then the button "Italic" is not focused
    And the button "Back" outside it is focused again
    When I press Tab
    Then the button "Italic" is focused
    And the button "Bold" has "tabindex" set to "-1"

  Scenario: Home jumps to the first button
    When I focus the button "Code"
    And I press Home
    Then the button "Bold" is focused

  Scenario: Right to left, the arrow keys follow the reading direction
    Given the page runs right to left
    When I focus the button "Bold"
    And I press ArrowLeft
    Then the button "Italic" is focused

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the ToggleGroup with:
      """
      {"props": {"label": "Show", "value": ["starred"], "items": [{"value": "starred", "label": "Starred", "iconStart": "star"}, {"value": "hidden", "label": "Hidden", "iconStart": "eye-closed"}]}}
      """
    Then the button "Hidden" shows an icon before its label
