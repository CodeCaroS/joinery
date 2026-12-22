Feature: LoadMore
  The count is a status message; the button asks for the next batch and is gone once all are shown.

  Scenario: Asks for more
    Given the LoadMore with:
      """
      { "props": { "shown": 20, "total": 134 } }
      """
    Then the text "Showing 20 of 134" is shown
    When I click the button "Show 20 more"
    Then "more" is reported 1 time

  Scenario: Nothing more to load
    Given the LoadMore with:
      """
      { "props": { "shown": 134, "total": 134 } }
      """
    Then the text "All 134 shown" is shown
    And there is no button named "Show 20 more"

  Scenario: Loading blocks a second request
    Given the LoadMore with:
      """
      { "props": { "shown": 40, "loading": true } }
      """
    When I click the button "Show 20 more"
    Then "more" is not reported

  Scenario: With the keyboard, the last batch keeps focus on the status, not the page start
    Given the LoadMore with:
      """
      { "props": { "shown": 120, "total": 134 } }
      """
    When I focus the button "Show 20 more"
    And I press Enter
    Then "more" is reported 1 time
    When the app shows the last batch
    Then the status "All 134 shown" is focused

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the LoadMore with:
      """
      {"props": {"shown": 20, "total": 134, "iconEnd": "chevron-down"}}
      """
    Then the button "Show 20 more" shows an icon after its label
