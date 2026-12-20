Feature: Select
  A native select with a visible label. Choosing an option tells the app the new value.

  Background:
    Given the Select with:
      """
      { "props": { "id": "sort", "label": "Sort by", "value": "new", "options": [{ "value": "new", "label": "Newest first" }, { "value": "old", "label": "Oldest first" }, { "value": "long", "label": "Longest first" }] } }
      """

  Scenario: It shows the chosen value under its label
    Then there is a combobox named "Sort by"
    And the combobox "Sort by" shows "Newest first"

  Scenario: Choosing an option reports the new value
    When I choose "Oldest first" in the combobox "Sort by"
    Then "change" is reported with "old"
    And the app's "value" is "old"
    And the combobox "Sort by" shows "Oldest first"

  Scenario: An error is tied to the control
    Given the Select with:
      """
      { "props": { "id": "lang", "label": "Language", "error": "Choose a language", "options": [{ "value": "de", "label": "German" }, { "value": "en", "label": "English" }] } }
      """
    Then the combobox "Language" is described by "Choose a language"
    And the combobox "Language" has "aria-invalid" set to "true"

  Scenario: The keyboard changes the value
    When I focus the combobox "Sort by"
    And I press ArrowDown
    Then "change" is reported with "old"
