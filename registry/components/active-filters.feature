Feature: ActiveFilters
  Every active filter has its own remove button, named after it, and one button clears them all.
  Without filters there is nothing.

  Background:
    Given the ActiveFilters with:
      """
      { "props": { "id": "active", "items": [{ "id": "css", "label": "CSS" }, { "id": "unread", "label": "Not read" }] } }
      """

  Scenario: Each filter can be removed on its own
    Then there is a group named "Active filters"
    And there is a button named "Remove CSS"
    And there is a button named "Remove Not read"

  Scenario: Removing one reports which
    When I click the button "Remove Not read"
    Then "remove" is reported with "unread"

  Scenario: Clear filters reports clear
    When I click the button "Clear filters"
    Then "clear" is reported 1 time

  Scenario: Nothing without filters
    Given the ActiveFilters with:
      """
      { "props": { "id": "active", "items": [] } }
      """
    Then there is no group named "Active filters"

  Scenario: Every button works with the keyboard
    When I focus the button "Remove CSS"
    And I press Enter
    Then "remove" is reported with "css"
    When I press Tab
    And I press Space
    Then "remove" is reported with "unread"

  Scenario: When no filter is left, focus goes to emptyFocus, not the page start
    Given there is a heading "12 results" with the id "results" outside it
    And the ActiveFilters with:
      """
      { "props": { "id": "active", "emptyFocus": "results", "items": [{ "id": "css", "label": "CSS" }] } }
      """
    When I focus the button "Clear filters"
    And I press Enter
    Then "clear" is reported 1 time
    When the app removes every filter
    Then the heading "12 results" outside it is focused
