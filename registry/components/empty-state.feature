Feature: EmptyState
  Says what is missing and how the place fills.

  Scenario: Title and explanation are read in order
    Given the EmptyState with:
      """
      { "props": { "title": "No videos yet" }, "text": "Add a TikTok link and the read text shows up here." }
      """
    Then the text reads "No videos yet Add a TikTok link and the read text shows up here."
