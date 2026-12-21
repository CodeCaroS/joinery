Feature: BarChart
  Bars from zero with each label and value written beside its bar, so the chart reads as a list.

  Background:
    Given the BarChart with:
      """
      { "props": { "title": "Videos per folder", "unit": "videos",
        "data": [ { "label": "Recipes", "value": 120 }, { "label": "Travel", "value": 30 } ] } }
      """

  Scenario: The chart is a named figure with one list item per bar
    Then there is a figure named "Videos per folder"
    And screen readers find 2 listitems
    And the text "Recipes" stands beside "120 videos"

  Scenario: Bars are drawn as a share of the largest value, from zero
    Then the bar for "Recipes" fills 100 percent
    And the bar for "Travel" fills 25 percent

  Scenario: A common scale compares several charts
    Given the BarChart with:
      """
      { "props": { "title": "Videos per folder", "max": 240,
        "data": [ { "label": "Recipes", "value": 120 } ] } }
      """
    Then the bar for "Recipes" fills 50 percent

  Scenario: Without data there is no chart
    Given the BarChart with:
      """
      { "props": { "title": "Videos per folder", "data": [] } }
      """
    Then screen readers find no figure

  Scenario: Right to left, the bars grow from the start side
    Given the page runs right to left
    Then the bar for "Travel" starts on the right
