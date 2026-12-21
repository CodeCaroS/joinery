Feature: YearHeatmap
  Every day of the year is a button named with its date and level. The grid is one Tab stop; arrow keys
  move by day and week. Choosing a day reports it.

  Scenario: A day is read with its date and level
    Given the YearHeatmap with:
      """
      { "props": { "year": 2026, "label": "Reading", "levels": ["Not read", "Read"], "values": { "2026-03-12": 1 }, "today": "2026-03-12" } }
      """
    Then there is a button named "12 March 2026: Read"
    And there is a button named "13 March 2026: Not read"

  Scenario: The grid is one Tab stop, starting at today
    Given the YearHeatmap with:
      """
      { "props": { "year": 2026, "label": "Reading", "levels": ["Not read", "Read"], "values": { "2026-03-12": 1 }, "today": "2026-03-12" } }
      """
    When I press Tab
    Then the button "12 March 2026: Read" is focused

  Scenario: Arrow keys move by day down and by week across
    Given the YearHeatmap with:
      """
      { "props": { "year": 2026, "label": "Reading", "levels": ["Not read", "Read"], "values": { "2026-03-12": 1 }, "today": "2026-03-12" } }
      """
    When I focus the button "12 March 2026: Read"
    And I press ArrowDown
    Then the button "13 March 2026: Not read" is focused
    When I press ArrowRight
    Then the button "20 March 2026: Not read" is focused
    When I press PageUp
    Then the button "20 February 2026: Not read" is focused

  Scenario: Choosing a day reports it
    Given the YearHeatmap with:
      """
      { "props": { "year": 2026, "label": "Reading", "levels": ["Not read", "Read"], "values": { "2026-03-12": 1 }, "today": "2026-03-12" } }
      """
    When I click the button "12 March 2026: Read"
    Then "select" is reported with "2026-03-12"

  Scenario: Enter on a day reports it
    Given the YearHeatmap with:
      """
      { "props": { "year": 2026, "label": "Reading", "levels": ["Not read", "Read"], "values": { "2026-03-12": 1 }, "today": "2026-03-12" } }
      """
    When I focus the button "12 March 2026: Read"
    And I press ArrowUp
    And I press Enter
    Then "select" is reported with "2026-03-11"

  Scenario: Home and End go to the ends of the week
    Given the YearHeatmap with:
      """
      { "props": { "year": 2026, "label": "Reading", "levels": ["Not read", "Read"], "values": { "2026-03-12": 1 }, "today": "2026-03-12" } }
      """
    When I focus the button "12 March 2026: Read"
    And I press Home
    Then the button "9 March 2026: Not read" is focused
    When I press End
    Then the button "15 March 2026: Not read" is focused

  Scenario: Keys stop at the first and last day shown
    Given the YearHeatmap with:
      """
      { "props": { "year": 2026, "label": "Reading", "levels": ["Not read", "Some pages", "A chapter"], "values": { "2026-03-02": 1, "2026-03-03": 2, "2026-03-04": 2, "2026-03-05": 1, "2026-03-09": 2, "2026-03-12": 2, "2026-03-13": 1 }, "today": "2026-03-13", "start": "2026-03-01", "end": "2026-03-31" } }
      """
    When I focus the button "31 March 2026: Not read"
    And I press ArrowDown
    Then the button "31 March 2026: Not read" is focused
    When I press PageUp
    Then the button "31 March 2026: Not read" is focused

  Scenario: Right to left, ArrowLeft moves a week on
    Given the page runs right to left
    And the YearHeatmap with:
      """
      { "props": { "year": 2026, "label": "Reading", "levels": ["Not read", "Read"], "values": { "2026-03-12": 1 }, "today": "2026-03-12" } }
      """
    When I focus the button "12 March 2026: Read"
    And I press ArrowLeft
    Then the button "19 March 2026: Not read" is focused
