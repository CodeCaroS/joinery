Feature: YearHeatmap
  Deprecated wrapper: it draws Heatmap with preset "year" and passes today on as current, so existing code
  keeps working until it moves to Heatmap.

  Scenario: Today is the current day and the first Tab stop
    Given the YearHeatmap with:
      """
      { "props": { "year": 2026, "label": "Reading", "levels": ["Not read", "Read"], "values": { "2026-03-12": 1 }, "today": "2026-03-12" } }
      """
    Then there is a button named "12 March 2026: Read"
    When I press Tab
    Then the button "12 March 2026: Read" is focused
