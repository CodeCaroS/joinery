Feature: RadioGroup
  A fieldset whose legend asks the question, with native radios. Clicking a radio or its label, or the
  arrow keys, choose one and report its value; hint and error are read with the group.

  Background:
    Given the RadioGroup with:
      """
      { "props": { "id": "delivery", "label": "Delivery", "value": "standard",
                   "options": [ { "value": "standard", "label": "Standard" }, { "value": "express", "label": "Express" },
                                { "value": "pickup", "label": "Pick up" } ] } }
      """

  Scenario: The group is named by its legend and the current option is checked
    Then there is a radiogroup named "Delivery"
    And the radio "Standard" is checked
    And the radio "Express" is not checked

  Scenario: Clicking a label chooses its option
    When I click the label "Express"
    Then "change" is reported with "express"
    And the radio "Express" is checked
    And the radio "Standard" is not checked

  Scenario: Tab reaches the checked radio and the arrow keys choose
    When I press Tab
    Then the radio "Standard" is focused
    When I press ArrowDown
    Then "change" is reported with "express"
    And the radio "Express" is focused
    When I press ArrowUp
    Then "change" is reported with "standard"

  Scenario: Tab leaves the group after one stop
    When I press Tab
    And I press Tab
    Then the radio "Express" is not focused

  Scenario: Hint and error describe the group
    Given the RadioGroup with:
      """
      { "props": { "id": "contact", "label": "How should we contact you?", "hint": "Only for this order.",
                   "error": "Choose how we should contact you.",
                   "options": [ { "value": "email", "label": "E-mail" }, { "value": "phone", "label": "Phone" } ] } }
      """
    Then the radiogroup "How should we contact you?" is described by "Only for this order. Choose how we should contact you."
    And the radio "E-mail" is not checked
    And the radiogroup "How should we contact you?" has "aria-invalid" set to "true"
    And the radio "Phone" has "aria-describedby" set to "contact-error"

  Scenario: A required group marks every radio as required
    Given the RadioGroup with:
      """
      { "props": { "id": "plan", "label": "Plan", "required": true,
                   "options": [ { "value": "free", "label": "Free" }, { "value": "pro", "label": "Pro" } ] } }
      """
    Then the radio "Free" has "required" set to ""
    And the radio "Pro" has "required" set to ""
