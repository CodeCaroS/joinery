Feature: FilterChips
  Each chip is a toggle. Pressing one tells the app the chosen values, in the order of the options.
  Past the visible ones the rest fold behind "Show n more"; a chosen chip never folds away.

  Background:
    Given the FilterChips with:
      """
      { "props": { "id": "tags", "label": "Tags", "value": ["css"], "visible": 3, "options": [{ "value": "css", "label": "CSS", "count": 12 }, { "value": "git", "label": "Git", "count": 7 }, { "value": "ai", "label": "AI", "count": 31 }, { "value": "a11y", "label": "Accessibility", "count": 4 }, { "value": "sql", "label": "SQL", "count": 2 }] } }
      """

  Scenario: Chosen chips are pressed
    Then there is a group named "Tags"
    And the button "CSS 12" has "aria-pressed" set to "true"
    And the button "Git 7" has "aria-pressed" set to "false"
    And there is a button named "CSS 12"

  Scenario: Pressing chips reports the values in the options' order
    When I click the button "AI 31"
    Then "change" is reported with ["css", "ai"]
    When I click the button "CSS 12"
    Then "change" is reported with ["ai"]
    And the button "AI 31" has "aria-pressed" set to "true"

  Scenario: The rest folds behind Show more
    Then there is no button named "SQL 2"
    And the button "Show 2 more" has "aria-expanded" set to "false"
    When I click the button "Show 2 more"
    Then there is a button named "SQL 2"
    And the button "Show fewer" has "aria-expanded" set to "true"

  Scenario: A chosen chip never folds away
    Given the FilterChips with:
      """
      { "props": { "id": "tags", "label": "Tags", "value": ["sql"], "visible": 3, "options": [{ "value": "css", "label": "CSS" }, { "value": "git", "label": "Git" }, { "value": "ai", "label": "AI" }, { "value": "a11y", "label": "Accessibility" }, { "value": "sql", "label": "SQL" }] } }
      """
    Then there is a button named "SQL"
    And there is a button named "Show 1 more"

  Scenario: With the keyboard, un-pressing a chip past the fold keeps it and its focus until the next fold
    Given the FilterChips with:
      """
      { "props": { "id": "tags", "label": "Tags", "value": ["sql"], "visible": 3, "options": [{ "value": "css", "label": "CSS" }, { "value": "git", "label": "Git" }, { "value": "ai", "label": "AI" }, { "value": "a11y", "label": "Accessibility" }, { "value": "sql", "label": "SQL" }] } }
      """
    When I focus the button "SQL"
    And I press Enter
    Then "change" is reported with []
    And the button "SQL" is focused
    And the button "SQL" has "aria-pressed" set to "false"
    And there is a button named "Show 1 more"
    When I press Tab
    And I press Enter
    Then the button "Show fewer" has "aria-expanded" set to "true"
    When I press Enter
    Then there is no button named "SQL"
    And there is a button named "Show 2 more"

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the FilterChips with:
      """
      {"props": {"id": "show", "label": "Show", "value": ["starred"], "options": [{"value": "starred", "label": "Starred", "iconStart": "star"}, {"value": "shared", "label": "Shared", "iconStart": "share"}]}}
      """
    Then the button "Shared" shows an icon before its label
