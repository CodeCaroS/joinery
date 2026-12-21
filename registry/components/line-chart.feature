Feature: LineChart
  One line over time. The picture is hidden from screen readers; the title, the summary and a table of the
  values behind "Show data" say what it shows.

  Background:
    Given the LineChart with:
      """
      { "props": { "title": "Videos saved per week", "summary": "Saving doubled, from 12 to 26 a week.",
        "unit": "videos", "labelHeader": "Week", "valueHeader": "Saved",
        "points": [ { "label": "1 Nov", "value": 12 }, { "label": "8 Nov", "value": 20 }, { "label": "15 Nov", "value": 26 } ] } }
      """

  Scenario: The figure is named and the summary is read, not the picture
    Then there is a figure named "Videos saved per week"
    And the text "Saving doubled, from 12 to 26 a week." is shown
    And screen readers find no img

  Scenario: The values are in a table behind Show data
    Then screen readers find no table
    When I click the summary "Show data"
    Then there is a rowheader named "8 Nov"
    And there is a cell named "20 videos"

  Scenario: The line runs from the lowest to the highest value
    Then the line starts at the bottom and ends at the top

  Scenario: Show data opens from the keyboard
    When I focus the summary "Show data"
    And I press Enter
    Then there is a rowheader named "15 Nov"

  Scenario: Without points there is no chart
    Given the LineChart with:
      """
      { "props": { "title": "Videos saved per week", "summary": "Nothing saved yet.", "points": [] } }
      """
    Then screen readers find no figure

  Scenario: Right to left, the first point is drawn on the start side
    Given the page runs right to left
    Then the first point is drawn on the right
