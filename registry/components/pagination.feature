Feature: Pagination
  A named navigation with the current page marked. As buttons, choosing a page reports its number.

  Scenario: Links mark the current page and leave out the middle
    Given the Pagination with:
      """
      { "props": { "page": 5, "count": 10, "href": "?page={page}" } }
      """
    Then there is a navigation named "Pages"
    And the link "Page 5" is marked as the current page
    And the link "Next" has "href" set to "?page=6"
    And there is no link named "Page 3"

  Scenario: Buttons report the chosen page
    Given the Pagination with:
      """
      { "props": { "page": 1, "count": 3 } }
      """
    When I click the button "Page 3"
    Then "change" is reported with 3
    When I click the button "Next"
    Then "change" is reported with 2

  Scenario: Previous is disabled on the first page
    Given the Pagination with:
      """
      { "props": { "page": 1, "count": 3 } }
      """
    Then the button "Previous" has "aria-disabled" set to "true"
    When I click the button "Previous"
    Then "change" is not reported

  Scenario: Pages can be chosen with the keyboard
    Given the Pagination with:
      """
      { "props": { "page": 1, "count": 3 } }
      """
    When I focus the button "Page 3"
    And I press Enter
    Then "change" is reported with 3

  Scenario: A gap says that pages are left out
    Given the Pagination with:
      """
      { "props": { "page": 5, "count": 10, "href": "?page={page}" } }
      """
    Then the text "more pages" is shown

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the Pagination with:
      """
      {"props": {"page": 5, "count": 10, "href": "?page={page}", "iconStart": "arrow-left", "iconEnd": "arrow-right"}}
      """
    Then the link "Previous" shows an icon before its label
