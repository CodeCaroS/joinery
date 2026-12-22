Feature: Heatmap
  Every cell is named with its row, column and level; with selectable it is a button. The grid is one Tab stop; arrow keys move by
  day and week in the year and month presets, and by cell in the others. Choosing a cell reports its key.

  Scenario: A day is read with its date and level
    Given the Heatmap with:
      """
      { "props": { "selectable": true, "preset": "year", "year": 2026, "label": "Reading", "levels": ["Not read", "Read"], "values": { "2026-03-12": 1 }, "current": "2026-03-12" } }
      """
    Then there is a button named "12 March 2026: Read"
    And there is a button named "13 March 2026: Not read"

  Scenario: The grid is one Tab stop, starting at today
    Given the Heatmap with:
      """
      { "props": { "selectable": true, "preset": "year", "year": 2026, "label": "Reading", "levels": ["Not read", "Read"], "values": { "2026-03-12": 1 }, "current": "2026-03-12" } }
      """
    When I press Tab
    Then the button "12 March 2026: Read" is focused

  Scenario: Arrow keys move by day down and by week across
    Given the Heatmap with:
      """
      { "props": { "selectable": true, "preset": "year", "year": 2026, "label": "Reading", "levels": ["Not read", "Read"], "values": { "2026-03-12": 1 }, "current": "2026-03-12" } }
      """
    When I focus the button "12 March 2026: Read"
    And I press ArrowDown
    Then the button "13 March 2026: Not read" is focused
    When I press ArrowRight
    Then the button "20 March 2026: Not read" is focused
    When I press PageUp
    Then the button "20 February 2026: Not read" is focused

  Scenario: Choosing a day reports it
    Given the Heatmap with:
      """
      { "props": { "selectable": true, "preset": "year", "year": 2026, "label": "Reading", "levels": ["Not read", "Read"], "values": { "2026-03-12": 1 }, "current": "2026-03-12" } }
      """
    When I click the button "12 March 2026: Read"
    Then "select" is reported with "2026-03-12"

  Scenario: Enter on a day reports it
    Given the Heatmap with:
      """
      { "props": { "selectable": true, "preset": "year", "year": 2026, "label": "Reading", "levels": ["Not read", "Read"], "values": { "2026-03-12": 1 }, "current": "2026-03-12" } }
      """
    When I focus the button "12 March 2026: Read"
    And I press ArrowUp
    And I press Enter
    Then "select" is reported with "2026-03-11"

  Scenario: Home and End go to the ends of the week
    Given the Heatmap with:
      """
      { "props": { "selectable": true, "preset": "year", "year": 2026, "label": "Reading", "levels": ["Not read", "Read"], "values": { "2026-03-12": 1 }, "current": "2026-03-12" } }
      """
    When I focus the button "12 March 2026: Read"
    And I press Home
    Then the button "9 March 2026: Not read" is focused
    When I press End
    Then the button "15 March 2026: Not read" is focused

  Scenario: Keys stop at the first and last day shown, PageUp at the first
    Given the Heatmap with:
      """
      { "props": { "selectable": true, "preset": "year", "year": 2026, "label": "Reading", "levels": ["Not read", "Some pages", "A chapter"], "values": { "2026-03-02": 1, "2026-03-03": 2, "2026-03-04": 2, "2026-03-05": 1, "2026-03-09": 2, "2026-03-12": 2, "2026-03-13": 1 }, "current": "2026-03-13", "start": "2026-03-01", "end": "2026-03-31" } }
      """
    When I focus the button "31 March 2026: Not read"
    And I press ArrowDown
    Then the button "31 March 2026: Not read" is focused
    When I press PageUp
    Then the button "1 March 2026: Not read" is focused
    When I press Home
    Then the button "1 March 2026: Not read" is focused

  Scenario: Right to left, ArrowLeft moves a week on
    Given the page runs right to left
    And the Heatmap with:
      """
      { "props": { "selectable": true, "preset": "year", "year": 2026, "label": "Reading", "levels": ["Not read", "Read"], "values": { "2026-03-12": 1 }, "current": "2026-03-12" } }
      """
    When I focus the button "12 March 2026: Read"
    And I press ArrowLeft
    Then the button "19 March 2026: Not read" is focused

  Scenario: February has 29 days in a leap year
    Given the Heatmap with:
      """
      { "props": { "selectable": true, "preset": "month", "month": "2028-02", "label": "Reading", "levels": ["Not read", "Read"] } }
      """
    Then there is a button named "29 February 2028: Not read"
    And there is no button named "1 March 2028: Not read"

  Scenario: A month moves by day across and by week down
    Given the Heatmap with:
      """
      { "props": { "selectable": true, "preset": "month", "month": "2026-03", "label": "Reading", "levels": ["Not read", "Read"], "current": "2026-03-12" } }
      """
    When I press Tab
    Then the button "12 March 2026: Not read" is focused
    When I press ArrowRight
    Then the button "13 March 2026: Not read" is focused
    When I press ArrowDown
    Then the button "20 March 2026: Not read" is focused

  Scenario: A week of hours moves by cell
    Given the Heatmap with:
      """
      { "props": { "selectable": true, "preset": "week", "date": "2026-03-12", "label": "Visits", "levels": ["Quiet", "Busy"], "values": { "2026-03-12T09": 1 }, "current": "2026-03-12T09" } }
      """
    When I press Tab
    Then the button "Thursday 12 March 2026, 09:00: Busy" is focused
    When I press ArrowRight
    Then the button "Thursday 12 March 2026, 10:00: Quiet" is focused
    When I press ArrowDown
    Then the button "Friday 13 March 2026, 10:00: Quiet" is focused
    When I press End
    Then the button "Friday 13 March 2026, 23:00: Quiet" is focused
    When I press Control+Home
    Then the button "Monday 9 March 2026, 00:00: Quiet" is focused

  Scenario: A free matrix reports the row and column
    Given the Heatmap with:
      """
      { "props": { "selectable": true, "label": "Habits", "rows": ["Reading", "Running"], "columns": ["Mon", "Tue"], "levels": ["Skipped", "Done"], "values": { "Running/Tue": 1 } } }
      """
    Then there is a button named "Running, Tue: Done"
    When I click the button "Reading, Mon: Skipped"
    Then "select" is reported with "Reading/Mon"

  Scenario: Without selectable the cells are images to read, not buttons that do nothing
    Given the Heatmap with:
      """
      { "props": { "label": "Habits", "rows": ["Reading", "Running"], "columns": ["Mon", "Tue"], "levels": ["Skipped", "Done"], "values": { "Running/Tue": 1 } } }
      """
    Then there is no button named "Running, Tue: Done"
    And there is an img named "Running, Tue: Done"
    When I focus the img "Reading, Mon: Skipped"
    And I press ArrowRight
    Then the img "Reading, Tue: Skipped" is focused
    When I click the img "Reading, Tue: Skipped"
    Then "select" is not reported
