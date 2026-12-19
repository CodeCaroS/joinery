Feature: StatTile
  Read in order, the tile says what is counted, the number, and what it is compared with.

  Scenario: Label, value and comparison read in order
    Given the StatTile with:
      """
      { "props": { "label": "Failed jobs", "value": "12", "compare": "3 last week", "flag": true } }
      """
    Then the text reads "Failed jobs 12 3 last week"
