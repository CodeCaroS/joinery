Feature: Checkbox
  A native checkbox with a real label. Clicking the box or its label, or Space, flips it and reports the new state.

  Scenario: Consent starts unchecked and the label is part of the target
    Given the Checkbox with:
      """
      { "props": { "id": "news", "label": "Send me the newsletter", "hint": "You can unsubscribe in every issue." } }
      """
    Then the checkbox "Send me the newsletter" is described by "You can unsubscribe in every issue."
    When I click the label "Send me the newsletter"
    Then "change" is reported with true

  Scenario: Space works like a click
    Given the Checkbox with:
      """
      { "props": { "id": "terms", "label": "I have read the terms", "checked": true } }
      """
    When I press Tab
    And I press Space
    Then "change" is reported with false

  Scenario: An error describes the box and marks it invalid
    Given the Checkbox with:
      """
      { "props": { "id": "terms", "label": "I have read the terms", "error": "Please confirm the terms." } }
      """
    Then the checkbox "I have read the terms" is described by "Please confirm the terms."
    And the checkbox "I have read the terms" has "aria-invalid" set to "true"

  Scenario: An item of a to-do list is crossed out once ticked
    Given the Checkbox with:
      """
      { "props": { "id": "flour", "label": "500 g flour", "todo": true } }
      """
    Then the label "500 g flour" is not crossed out
    Given the Checkbox with:
      """
      { "props": { "id": "flour", "label": "500 g flour", "todo": true, "checked": true } }
      """
    Then the label "500 g flour" is crossed out
