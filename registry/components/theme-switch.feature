Feature: ThemeSwitch
  Light, Dark or System, and the theme. A pick applies to the whole page at once and is remembered
  for the next visit. System is the default and leaves light or dark to the operating system.

  Background:
    Given the ThemeSwitch with:
      """
      { "props": {} }
      """

  Scenario: Both choices are named groups, System and the first theme are pressed
    Then there is a group named "Color mode"
    And there is a group named "Theme"
    And the button "System" has "aria-pressed" set to "true"
    And the button "plain" has "aria-pressed" set to "true"
    And the page has no "data-scheme"

  Scenario: Dark applies to the page and is reported
    When I click the button "Dark"
    Then the page has "data-scheme" set to "dark"
    And the button "Dark" has "aria-pressed" set to "true"
    And the button "System" has "aria-pressed" set to "false"
    And "change" is reported with {"theme": "plain", "scheme": "dark"}

  Scenario: A theme applies to the page
    When I click the button "blue"
    Then the page has "data-theme" set to "blue"
    And "change" is reported with {"theme": "blue", "scheme": "system"}

  Scenario: System hands light or dark back to the operating system
    When I click the button "Dark"
    And I click the button "System"
    Then the page has no "data-scheme"

  Scenario: The choice is remembered for the next visit
    When I click the button "Light"
    And I click the button "blue"
    Then "joinery-theme" is stored as {"theme": "blue", "scheme": "light"}
    When the page is loaded again
    Then the button "Light" has "aria-pressed" set to "true"
    And the button "blue" has "aria-pressed" set to "true"
    And the page has "data-scheme" set to "light"
    And the page has "data-theme" set to "blue"

  Scenario: A tampered stored value is ignored
    Given the browser has stored "joinery-theme" as {"theme": "x\" onload=alert(1)", "scheme": "sepia"}
    When the page is loaded again
    Then the button "System" has "aria-pressed" set to "true"
    And the button "plain" has "aria-pressed" set to "true"
    And the page has no "data-theme"
    And the page has no "data-scheme"

  Scenario: The keyboard works like a click
    When I focus the button "Dark"
    And I press Enter
    Then the page has "data-scheme" set to "dark"

  Scenario: With one theme only the color mode is offered
    Given the ThemeSwitch with:
      """
      { "props": { "themes": [ { "value": "plain", "label": "plain" } ] } }
      """
    Then there is a group named "Color mode"
    And there is no group named "Theme"

  Scenario: A custom storage key is used
    Given the ThemeSwitch with:
      """
      { "props": { "storageKey": "my-app-theme" } }
      """
    When I click the button "Dark"
    Then "my-app-theme" is stored as {"theme": "plain", "scheme": "dark"}
