Feature: Skeleton
  Grey blocks in the shape of the content to come. Screen readers skip them; the content arrives as itself.

  Scenario: Hidden from assistive technology, in the shape of a card
    Given the Skeleton with:
      """
      { "props": { "lines": 2, "media": true } }
      """
    Then the skeleton is hidden from screen readers
    And the skeleton has 2 lines and an image block

  Scenario: With a label there are words to read
    Given the Skeleton with:
      """
      { "props": { "lines": 2, "label": "Loading videos" } }
      """
    Then the text "Loading videos" is shown
