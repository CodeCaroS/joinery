Feature: ImageGrid
  Pictures in a named list, each with its alt text and caption; nothing at all when there are none.

  Background:
    Given the ImageGrid with:
      """
      { "props": { "label": "Photos from the trip", "items": [ { "src": "data:image/gif;base64,R0lGODlhAQABAAAAACw=", "alt": "Sand dunes", "caption": "Day 1" }, { "src": "data:image/gif;base64,R0lGODlhAQABAAAAACw=", "alt": "A harbor", "caption": "Day 2" } ] } }
      """

  Scenario: The pictures are a named list
    Then the list "Photos from the trip" has 2 items
    And there is an img named "Sand dunes"
    And the text "Day 2" is shown

  Scenario: No pictures, no list
    Given the ImageGrid with:
      """
      { "props": { "label": "Photos", "items": [] } }
      """
    Then screen readers find no lists
