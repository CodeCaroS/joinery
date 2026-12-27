Feature: Combobox
  A text field that filters a list of options as you type. Focus stays in the field, arrow keys move the
  active option, Enter or a click picks it. A status line says how many results there are.

  Scenario: Typing filters, says how many match and picks with Enter
    Given the Combobox with:
      """
      { "props": { "id": "country", "label": "Country", "options": [ { "value": "at", "label": "Austria" }, { "value": "be", "label": "Belgium" }, { "value": "dk", "label": "Denmark" }, { "value": "de", "label": "Germany" }, { "value": "ch", "label": "Switzerland" } ] } }
      """
    Then the list of options is closed
    When I type "an" into the combobox "Country"
    Then the list of options is open
    And there are 2 options
    And the status reads "2 results"
    And the option "Germany" is active
    When I press ArrowDown
    Then the option "Switzerland" is active
    When I press Enter
    Then "change" is reported with "ch"
    And the combobox "Country" shows "Switzerland"
    And the list of options is closed

  Scenario: Keys that belong to an input method pick and close nothing
    Given the Combobox with:
      """
      { "props": { "id": "country", "label": "Country", "options": [ { "value": "at", "label": "Austria" }, { "value": "de", "label": "Germany" }, { "value": "ch", "label": "Switzerland" } ] } }
      """
    When I type "r" into the combobox "Country"
    Then the option "Austria" is active
    When I press Enter while an input method is composing
    Then "change" is not reported
    And the list of options is open
    When I press Escape while an input method is composing
    Then the list of options is open
    When I press ArrowDown while an input method is composing
    Then the option "Austria" is active

  Scenario: Arrows open the list and wrap; Escape closes it and keeps the choice
    Given the Combobox with:
      """
      { "props": { "id": "country", "label": "Country", "value": "be", "options": [ { "value": "at", "label": "Austria" }, { "value": "be", "label": "Belgium" }, { "value": "dk", "label": "Denmark" } ] } }
      """
    Then the combobox "Country" shows "Belgium"
    When I focus the combobox "Country"
    And I press ArrowUp
    Then the list of options is open
    And the option "Denmark" is active
    When I press ArrowDown
    Then the option "Austria" is active
    When I type "xyz" into the combobox "Country"
    And I press Escape
    Then the list of options is closed
    And the combobox "Country" shows "Belgium"
    And "change" is not reported

  Scenario: Nothing matches
    Given the Combobox with:
      """
      { "props": { "id": "country", "label": "Country", "options": [ { "value": "at", "label": "Austria" }, { "value": "de", "label": "Germany" } ] } }
      """
    When I type "zz" into the combobox "Country"
    Then there are 0 options
    And the status reads "No results"
    And the text "No results" is shown

  Scenario: A click picks an option
    Given the Combobox with:
      """
      { "props": { "id": "country", "label": "Country", "options": [ { "value": "at", "label": "Austria" }, { "value": "de", "label": "Germany" } ] } }
      """
    When I click the combobox "Country"
    Then there are 2 options
    When I click the option "Germany"
    Then "change" is reported with "de"
    And the combobox "Country" shows "Germany"
    And the combobox "Country" is focused

  Scenario: Several choices as chips
    Given the Combobox with:
      """
      { "props": { "id": "topics", "label": "Topics", "multiple": true, "value": ["design"], "options": [ { "value": "design", "label": "Design" }, { "value": "a11y", "label": "Accessibility" }, { "value": "code", "label": "Code" } ] } }
      """
    Then there is a button named "Remove Design"
    When I type "co" into the combobox "Topics"
    And I press Enter
    Then "change" is reported with ["design","code"]
    And there is a button named "Remove Code"
    And the list of options is open
    When I click the button "Remove Design"
    Then "change" is reported with ["code"]
    And there is no button named "Remove Design"
    When I press Backspace
    Then "change" is reported with []
    And the status reads "Code removed"

  Scenario: Results the app loads
    Given the Combobox with:
      """
      { "props": { "id": "person", "label": "Person", "filter": false, "loading": false, "options": [] } }
      """
    When the app sets "loading" to true
    And I type "ad" into the combobox "Person"
    Then "search" is reported with "ad"
    And the status reads "Loading…"
    When the app sets "options" to [ { "value": "ada", "label": "Ada" }, { "value": "adam", "label": "Adam" } ]
    And the app sets "loading" to false
    Then there are 2 options
    And the status reads "2 results"

  Scenario: Alt+ArrowDown only opens; an emptied field clears the choice when it is left
    Given the Combobox with:
      """
      { "props": { "id": "country", "label": "Country", "value": "de", "options": [ { "value": "at", "label": "Austria" }, { "value": "de", "label": "Germany" } ] } }
      """
    When I focus the combobox "Country"
    And I press Alt+ArrowDown
    Then the list of options is open
    And there are 2 options
    And the combobox "Country" has no "aria-activedescendant"
    When I type "" into the combobox "Country"
    And focus moves away
    Then "change" is reported with ""
    And the list of options is closed

  Scenario: Extra attributes go to the input, the class to the field
    Given the Combobox with:
      """
      { "props": { "id": "country", "label": "Country", "class": "wide", "data-kind": "place", "aria-required": "true", "options": [ { "value": "at", "label": "Austria" } ] } }
      """
    Then the combobox "Country" has "aria-required" set to "true"
    And the combobox "Country" has "data-kind" set to "place"

  Scenario: A form sends the value, not the label
    Given the Combobox with:
      """
      { "props": { "id": "country", "label": "Country", "name": "country", "value": "at", "options": [ { "value": "at", "label": "Austria" }, { "value": "de", "label": "Germany" } ] } }
      """
    And the component sits in a form
    Then the form holds "country=at"
    When I type "ger" into the combobox "Country"
    And I press Enter
    Then the form holds "country=de"

  Scenario: With several choices a form sends each value
    Given the Combobox with:
      """
      { "props": { "id": "tags", "label": "Tags", "name": "tag", "multiple": true, "value": ["a"], "options": [ { "value": "a", "label": "Design" }, { "value": "b", "label": "Travel" } ] } }
      """
    And the component sits in a form
    When I type "tra" into the combobox "Tags"
    And I press Enter
    Then the form holds "tag=a&tag=b"
    When I click the button "Remove Design"
    Then the form holds "tag=b"

  Scenario: The form sends what the field shows, also after clearing it and after a reset
    Given the Combobox with:
      """
      { "props": { "id": "land", "label": "Country", "name": "country", "options": [ { "value": "at", "label": "Austria" }, { "value": "de", "label": "Germany" } ] } }
      """
    And the component sits in a form
    When I type "ger" into the combobox "Country"
    And I press Enter
    Then the form holds "country=de"
    When I type "xyz" into the combobox "Country"
    And I press Enter
    Then the combobox "Country" shows "Germany"
    And the form holds "country=de"
    When I type "" into the combobox "Country"
    And I press Enter
    Then the form holds "country="
    When I type "aus" into the combobox "Country"
    And I press Enter
    And the form around it is reset
    Then the combobox "Country" shows ""
    And the form holds "country="
