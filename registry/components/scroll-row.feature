Feature: ScrollRow
  A row of cards that scrolls sideways. Two buttons move it by what is in view, a count says where it is,
  and both are there only when the cards don't fit.

  Background:
    Given the window is 390 px wide
    And the ScrollRow with:
      """
      { "props": { "id": "shop", "title": "Small shop", "items": [
        { "id": "a", "title": "Inventory", "href": "/a" }, { "id": "b", "title": "Pricing", "href": "/b" }, { "id": "c", "title": "Content planner", "href": "/c" } ] } }
      """

  Scenario: The row is a named region with one heading per level
    Then there is a region named "Small shop"
    And there is a heading named "Small shop"
    And there is a heading named "Inventory"
    And the region "Small shop" scrolls sideways

  Scenario: At the start only next works
    Then the text "1 of 3" is shown
    And the button "Previous: Small shop" has "aria-disabled" set to "true"
    And the button "Next: Small shop" has no "aria-disabled"

  Scenario: Next moves to the following card and says so
    When I click the button "Next: Small shop"
    Then the count reads "2 of 3"
    And the button "Previous: Small shop" has no "aria-disabled"

  Scenario: The keyboard goes to the end and back, the button keeps the focus
    When I focus the button "Next: Small shop"
    And I press Enter
    Then the count reads "2 of 3"
    When I press Enter
    Then the count reads "3 of 3"
    And the button "Next: Small shop" has "aria-disabled" set to "true"
    And the button "Next: Small shop" is focused
    When I click the button "Previous: Small shop"
    Then the count reads "2 of 3"

  Scenario: Two quick presses move two cards
    When I double-click the button "Next: Small shop"
    Then the count reads "3 of 3"

  Scenario: Right to left it moves the other way
    Given the page runs right to left
    When I click the button "Next: Small shop"
    Then the count reads "2 of 3"

  Scenario: When everything fits there are no buttons
    Given the ScrollRow with:
      """
      { "props": { "id": "one", "title": "Bundles", "items": [{ "id": "z", "title": "Small shop bundle" }] } }
      """
    Then there is no button named "Next: Bundles"

  Scenario: On a wide window it counts the cards in view, up to the last one
    Given the window is 700 px wide
    And the ScrollRow with:
      """
      { "props": { "id": "wide", "title": "Templates", "items": [
        { "id": "p", "title": "Inventory" }, { "id": "q", "title": "Pricing" }, { "id": "r", "title": "Planner" }, { "id": "s", "title": "Checklist" } ] } }
      """
    Then the count reads "1 to 2 of 4"
    When I click the button "Next: Templates"
    Then the count reads "3 to 4 of 4"
    And the button "Next: Templates" has "aria-disabled" set to "true"
    When I click the button "Previous: Templates"
    Then the count reads "1 to 2 of 4"

  Scenario: Straight back after a press, without waiting
    When I click the button "Next: Small shop"
    And I click the button "Previous: Small shop"
    Then the count reads "1 of 3"

  Scenario: The arrow keys scroll the row
    When I press Tab until the region "Small shop" is focused
    And I press ArrowRight
    Then the count reads "2 of 3"

  Scenario: An empty row has no buttons
    Given the ScrollRow with:
      """
      { "props": { "id": "none", "title": "Soon", "items": [] } }
      """
    Then there is a heading named "Soon"
    And there is no button named "Next: Soon"

  Scenario: Tabbing to a card brings all of it into view
    When I press Tab until the link "Pricing" is focused
    Then the count reads "2 of 3"
