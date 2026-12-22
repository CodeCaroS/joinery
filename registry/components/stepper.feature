Feature: Stepper
  Where you are in a wizard: the count in words, done steps checked and linking back, the current one marked,
  upcoming ones not reachable.

  Background:
    Given the Stepper with:
      """
      { "props": { "current": 1, "steps": [ { "label": "Account", "href": "#account" }, { "label": "Payment" },
                                            { "label": "Address", "href": "#address" }, { "label": "Review" } ] } }
      """

  Scenario: The position in words
    Then the text "Step 2 of 4: Payment" is shown
    And the list "Steps" has 4 items

  Scenario: The current step is marked
    Then the text "Payment" is marked as the current step

  Scenario: A done step links back and says it is done
    Then there is a link named "Account (done)"
    And the link "Account (done)" leads to "#account"

  Scenario: Upcoming steps are not links, even with an address
    Then there is no link named "Address"

  Scenario: Compact windows keep the count and the link back usable
    Given the window is 400 px wide
    Then the text "Step 2 of 4: Payment" is shown
    And the link "Account (done)" is at least 24 px high

  Scenario: Tab reaches the link back, and only that
    When I press Tab
    Then the link "Account (done)" is focused

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the Stepper with:
      """
      {"props": {"current": 1, "steps": [{"label": "Account", "href": "#account", "iconEnd": "edit"}, {"label": "Payment"}, {"label": "Address"}, {"label": "Review"}]}}
      """
    Then the link "Account (done)" shows an icon after its label
