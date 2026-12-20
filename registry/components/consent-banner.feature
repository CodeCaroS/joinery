Feature: ConsentBanner
  Rejecting is as easy as accepting: two equal buttons on the first layer. Choosing shows one unchecked box
  per purpose, and only the checked ones are agreed to.

  Background:
    Given the ConsentBanner with:
      """
      { "props": { "id": "consent", "title": "Cookies on joinery docs", "text": "Both are off until you agree.",
                   "privacyHref": "/privacy",
                   "purposes": [ { "id": "stats", "label": "Count visits" }, { "id": "video", "label": "Show embedded videos" } ] } }
      """

  Scenario: A named region with equal choices and the privacy policy
    Then there is a region named "Cookies on joinery docs"
    And there is a link named "Privacy policy"
    And the button "Reject all" is as wide as the button "Accept all"

  Scenario: Reject all agrees to nothing
    When I click the button "Reject all"
    Then "decide" is reported with ""

  Scenario: Accept all agrees to every purpose
    When I click the button "Accept all"
    Then "decide" is reported with "stats, video"

  Scenario: Choosing starts with nothing checked and saves only what was checked
    When I click the button "Choose"
    Then the checkbox "Count visits" is not checked
    And the checkbox "Show embedded videos" is not checked
    When I click the label "Show embedded videos"
    And I click the button "Save choice"
    Then "decide" is reported with "video"

  Scenario: With the keyboard, Choose moves focus to the first purpose
    When I focus the button "Choose"
    And I press Enter
    Then the checkbox "Count visits" is focused
    When I press Space
    And I press Tab 4 times
    Then the button "Save choice" is focused
