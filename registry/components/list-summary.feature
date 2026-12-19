Feature: ListSummary
  One line of counts; the separators are not read.

  Scenario: Counts and a note
    Given the ListSummary with:
      """
      { "props": { "items": [ { "count": 3, "label": "running" }, { "count": 12, "label": "waiting" } ], "note": "about 4 min left" } }
      """
    Then the text "3 running" is shown
    And the text "12 waiting" is shown
    And the text "about 4 min left" is shown
