Feature: Accordion
  A stack of disclosures: several can be open at once; with a name only one stays open.

  Background:
    Given the Accordion with:
      """
      { "props": { "items": [ { "summary": "Which files can I add?", "content": "Videos and photos." }, { "summary": "Does it work offline?", "content": "Yes." } ] } }
      """

  Scenario: Several panels stay open at once
    When I click the summary "Which files can I add?"
    And I click the summary "Does it work offline?"
    Then the disclosure "Which files can I add?" is open
    And the disclosure "Does it work offline?" is open
    And "toggle" is reported with { "index": 1, "open": true }

  Scenario: Enter on a summary opens its panel
    When I focus the summary "Does it work offline?"
    And I press Enter
    Then the disclosure "Does it work offline?" is open
    And the disclosure "Which files can I add?" is closed

  Scenario: With a name, opening one panel closes the open one
    Given the Accordion with:
      """
      { "props": { "name": "faq-steps", "items": [ { "summary": "Install", "content": "Run the installer.", "open": true }, { "summary": "Connect", "content": "Sign in." } ] } }
      """
    Then the disclosure "Install" is open
    When I click the summary "Connect"
    Then the disclosure "Connect" is open
    And the disclosure "Install" is closed

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the Accordion with:
      """
      {"props": {"items": [{"summary": "Which files can I add?", "content": "Videos and photos.", "iconStart": "info"}]}}
      """
    Then the summary "Which files can I add?" shows an icon before its label
