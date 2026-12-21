Feature: Autocomplete
  Typing shows the suggestions that contain the text. People may keep their own text: Enter keeps it, an
  arrow key and Enter (or a click) take a suggestion, Escape closes the list and keeps the text.

  Scenario: Typing shows the matching suggestions and keeps the text
    Given the Autocomplete with:
      """
      { "props": { "id": "destination", "label": "Destination", "suggestions": ["Amsterdam", "Barcelona", "Berlin", "Bern", "Lisbon"] } }
      """
    When I type "ber" into the combobox "Destination"
    Then there is an option named "Berlin"
    And there is an option named "Bern"
    And there is no option named "Lisbon"
    And "change" is reported with "ber"

  Scenario: Enter without a chosen suggestion keeps the typed text
    Given the Autocomplete with:
      """
      { "props": { "id": "destination", "label": "Destination", "suggestions": ["Berlin", "Bern"] } }
      """
    When I type "Bergen" into the combobox "Destination"
    And I press Enter
    Then the combobox "Destination" shows "Bergen"

  Scenario: An arrow key and Enter take a suggestion
    Given the Autocomplete with:
      """
      { "props": { "id": "destination", "label": "Destination", "suggestions": ["Berlin", "Bern"] } }
      """
    When I type "ber" into the combobox "Destination"
    And I press ArrowDown
    And I press Enter
    Then the combobox "Destination" shows "Berlin"
    And "change" is reported with "Berlin"

  Scenario: Escape closes the list and keeps the text
    Given the Autocomplete with:
      """
      { "props": { "id": "destination", "label": "Destination", "suggestions": ["Berlin", "Bern"] } }
      """
    When I type "ber" into the combobox "Destination"
    And I press Escape
    Then the list of options is closed
    And the combobox "Destination" shows "ber"

  Scenario: A click takes a suggestion
    Given the Autocomplete with:
      """
      { "props": { "id": "destination", "label": "Destination", "suggestions": ["Berlin", "Bern"] } }
      """
    When I type "be" into the combobox "Destination"
    And I click the option "Bern"
    Then the combobox "Destination" shows "Bern"

  Scenario: Accents are ignored, and the typed part of each suggestion is quieter
    Given the Autocomplete with:
      """
      { "props": { "id": "destination", "label": "Destination", "suggestions": ["Zürich", "Zug", "Bern"] } }
      """
    When I type "zur" into the combobox "Destination"
    Then there is an option named "Zürich"
    And there is no option named "Zug"
    And the typed part is quieter in the suggestions: "Zür"

  Scenario: While nothing matches the list is closed, and Escape clears the text at once
    Given the Autocomplete with:
      """
      { "props": { "id": "destination", "label": "Destination", "suggestions": ["Berlin", "Bern"] } }
      """
    When I type "Oslo" into the combobox "Destination"
    Then the list of options is closed
    When I press Escape
    Then the combobox "Destination" shows ""
    And "change" is reported with ""

  Scenario: A second Escape clears the text after the first closed the list
    Given the Autocomplete with:
      """
      { "props": { "id": "destination", "label": "Destination", "suggestions": ["Berlin", "Bern"] } }
      """
    When I type "ber" into the combobox "Destination"
    And I press Escape
    Then the list of options is closed
    When I press Escape
    Then the combobox "Destination" shows ""

  Scenario: Leaving the field keeps text that matches nothing
    Given the Autocomplete with:
      """
      { "props": { "id": "destination", "label": "Destination", "suggestions": ["Berlin", "Bern"] } }
      """
    When I type "Bergen" into the combobox "Destination"
    And I press Tab
    Then the combobox "Destination" shows "Bergen"
    And "change" is reported with "Bergen"
