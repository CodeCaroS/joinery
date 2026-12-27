Feature: CheckboxGroup
  A fieldset whose legend asks the question, with one native checkbox per option. Each box is ticked on its
  own, and every change reports all ticked values in the order of the options.

  Background:
    Given the CheckboxGroup with:
      """
      { "props": { "id": "days", "label": "Which days?", "hint": "Select all that apply.", "value": ["thu"],
                   "options": [ { "value": "mon", "label": "Monday" }, { "value": "thu", "label": "Thursday" }, { "value": "sun", "label": "Sunday" } ] } }
      """

  Scenario: The group is named by its legend and described by the hint
    Then there is a group named "Which days?"
    And the group "Which days?" is described by "Select all that apply."
    And the checkbox "Thursday" is checked
    And the checkbox "Monday" is not checked

  Scenario: Ticking reports all values in the order of the options
    When I click the label "Monday"
    Then "change" is reported with ["mon","thu"]
    And the checkbox "Monday" is checked
    And the checkbox "Thursday" is checked

  Scenario: Unticking the last one reports an empty list
    When I click the checkbox "Thursday"
    Then "change" is reported with []
    And the checkbox "Thursday" is not checked

  Scenario: Every box is a Tab stop and Space ticks it
    When I press Tab
    Then the checkbox "Monday" is focused
    When I press Space
    Then "change" is reported with ["mon","thu"]
    When I press Tab
    Then the checkbox "Thursday" is focused

  Scenario: The error is read with the group and with every box
    Given the CheckboxGroup with:
      """
      { "props": { "id": "notify", "label": "How should we remind you?", "error": "Select at least one way.",
                   "options": [ { "value": "email", "label": "E-mail", "hint": "The evening before" }, { "value": "push", "label": "Notification" } ] } }
      """
    Then the group "How should we remind you?" is described by "Select at least one way."
    And the checkbox "E-mail" is described by "The evening before Select at least one way."
    And the checkbox "Notification" has "aria-invalid" set to "true"

  Scenario: Tab brings a box of a long list into view
    Given the CheckboxGroup with:
      """
      { "props": { "id": "many", "label": "Recipes", "scroll": true, "options": [
        { "value": "a", "label": "Apple crumble" }, { "value": "b", "label": "Bean stew" }, { "value": "c", "label": "Carrot soup" }, { "value": "d", "label": "Dumplings" },
        { "value": "e", "label": "Egg curry" }, { "value": "f", "label": "Fried rice" }, { "value": "g", "label": "Gnocchi" }, { "value": "h", "label": "Hummus" },
        { "value": "i", "label": "Ice cream" }, { "value": "j", "label": "Jam" }, { "value": "k", "label": "Kale" }, { "value": "l", "label": "Lentils" },
        { "value": "m", "label": "Muesli" }, { "value": "n", "label": "Noodles" }, { "value": "o", "label": "Onion tart" }, { "value": "p", "label": "Pizza" } ] } }
      """
    When I press Tab until the checkbox "Pizza" is focused
    Then the checkbox "Pizza" fits in the window
