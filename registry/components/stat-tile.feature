Feature: StatTile
  Read in order, the tile says what is counted, the number, and what it is compared with. A flagged
  tile also says so in words, not only with its line.

  Scenario: Label, value and comparison read in order
    Given the StatTile with:
      """
      { "props": { "label": "Failed jobs", "value": "12", "compare": "3 last week", "flag": true } }
      """
    Then the text reads "Failed jobs 12 3 last week Needs attention"

  Scenario: An unflagged tile says nothing more
    Given the StatTile with:
      """
      { "props": { "label": "Jobs", "value": "140", "compare": "128 last week" } }
      """
    Then the text reads "Jobs 140 128 last week"
