Feature: Badge
  A count on another element. The number on screen is capped; what is read out keeps the full count and
  says what is counted. At 0 there is no badge.

  Scenario: A small count is shown as it is
    Given the Badge with:
      """
      { "props": { "count": 3, "label": "unread" } }
      """
    Then the badge shows "3" and reads "3 unread"

  Scenario: A large count is capped, the full count is read
    Given the Badge with:
      """
      { "props": { "count": 250, "label": "unread" } }
      """
    Then the badge shows "99+" and reads "250 unread"

  Scenario: The cap can be lower
    Given the Badge with:
      """
      { "props": { "count": 12, "max": 9, "label": "new videos" } }
      """
    Then the badge shows "9+" and reads "12 new videos"

  Scenario: Nothing at zero
    Given the Badge with:
      """
      { "props": { "count": 0, "label": "unread" } }
      """
    Then there is no badge

  Scenario: A dot when something is new but not counted
    Given the Badge with:
      """
      { "props": { "dot": true, "label": "new" } }
      """
    Then the badge is a dot that reads "new"
