Feature: DescriptionList
  Facts as name and value. A row may end with a link whose name says what it changes.

  Scenario: Every value is read with its name
    Given the DescriptionList with:
      """
      { "props": { "items": [ { "label": "Size", "value": "348 KB" }, { "label": "Type", "value": "PDF" } ] } }
      """
    Then the text "Size" is shown
    And the text "348 KB" is shown
    And there is no link named "Change Size"

  Scenario: The link of a row says what it changes
    Given the DescriptionList with:
      """
      { "props": { "items": [ { "label": "Name", "value": "Ada Novak", "href": "#name", "action": "Change" },
                              { "label": "Delivery", "value": "Standard", "href": "#delivery", "action": "Change" } ] } }
      """
    Then the link "Change Delivery" has "href" set to "#delivery"
    And the link "Change Name" is at least 24 px high

  Scenario: An address that runs a script is not a link target
    Given the DescriptionList with:
      """
      { "props": { "items": [ { "label": "Name", "value": "Ada", "href": "javascript:alert(1)", "action": "Change" } ] } }
      """
    Then the text "Ada" is shown
    And there is no link named "Change Name"
