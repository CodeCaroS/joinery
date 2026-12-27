Feature: Table
  A table with a caption, headers for every cell, and sorting from the header: pressing a sortable header
  sorts by it, ascending first, and pressing it again flips the direction.

  Background:
    Given the Table with:
      """
      { "props": { "id": "files", "caption": "Files",
        "columns": [ { "key": "name", "label": "Name", "sortable": true }, { "key": "size", "label": "Size (KB)", "numeric": true, "sortable": true } ],
        "rows": [ { "name": "invoice.csv", "size": 12.4 }, { "name": "Price list.pdf", "size": 348 }, { "name": "stock.xlsx", "size": 96 } ],
        "sort": { "key": "size", "direction": "descending" } } }
      """

  Scenario: The caption names the table, and every row has a header
    Then there is a table named "Files"
    And there is a rowheader named "invoice.csv"
    And the column "Size (KB)" is sorted descending
    And the table "Files" starts with "Price list.pdf"

  Scenario: Pressing a header sorts by it, ascending first
    When I click the button "Name"
    Then the column "Name" is sorted ascending
    And the column "Size (KB)" is not sorted
    And the table "Files" starts with "invoice.csv"
    And "sort" is reported with {"key":"name","direction":"ascending"}

  Scenario: Pressing it again flips the direction
    When I click the button "Name"
    And I click the button "Name"
    Then the column "Name" is sorted descending
    And the table "Files" starts with "stock.xlsx"

  Scenario: Numbers sort as numbers
    When I click the button "Size (KB)"
    Then the column "Size (KB)" is sorted ascending
    And the table "Files" starts with "invoice.csv"

  Scenario: A wide table scrolls in its own region on a phone
    Given the window is 320 px wide
    Then the region "Files" can be reached with Tab

  Scenario: The keyboard sorts too
    When I press Tab until the button "Name" is focused
    And I press Enter
    Then the column "Name" is sorted ascending
    When I press Space
    Then the column "Name" is sorted descending

  Scenario: Rows become cards on a phone, and the headers can still sort
    Given the Table with:
      """
      { "props": { "id": "plans", "caption": "Plans", "stack": true, "density": "compact",
        "columns": [ { "key": "plan", "label": "Plan" }, { "key": "price", "label": "Price (€)", "numeric": true, "sortable": true }, { "key": "folders", "label": "Folders" } ],
        "rows": [ { "plan": "Free", "price": 0, "folders": "By hand" }, { "plan": "Archive", "price": 4, "folders": "Suggested" } ] } }
      """
    And the window is 320 px wide
    Then there is a rowheader named "Free"
    And the button "Price (€)" is at least 24 px high
    When I click the button "Price (€)"
    Then the column "Price (€)" is sorted ascending
    And "sort" is reported with {"key":"price","direction":"ascending"}

  Scenario: Names that stay in view keep their roles, and sorting still works
    Given the Table with:
      """
      { "props": { "id": "year", "caption": "Sales", "stickyHeader": true, "stickyColumn": true,
        "columns": [ { "key": "month", "label": "Month" }, { "key": "north", "label": "North", "numeric": true, "sortable": true } ],
        "rows": [ { "month": "January", "north": 3 }, { "month": "February", "north": 1 } ] } }
      """
    Then there is a rowheader named "January"
    When I click the button "North"
    Then the table "Sales" starts with "February"

  Scenario: Accented letters sort beside their plain ones, and equal rows keep their order
    Given the Table with:
      """
      { "props": { "id": "people", "caption": "People",
        "columns": [ { "key": "name", "label": "Name", "sortable": true }, { "key": "city", "label": "City", "sortable": true } ],
        "rows": [ { "name": "Zoe", "city": "Ulm" }, { "name": "Ärger", "city": "Ulm" }, { "name": "Bob", "city": "Ulm" } ] } }
      """
    When I click the button "Name"
    Then the table "People" lists "Ärger, Bob, Zoe"
    When I click the button "City"
    Then the table "People" lists "Zoe, Ärger, Bob"
