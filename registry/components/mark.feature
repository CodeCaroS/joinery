Feature: Mark
  The marker highlights one passage. It is a <mark> element, so the highlight is in the markup,
  not only in the color.

  Scenario: The marked text is a mark element
    Given the Mark with:
      """
      { "props": {}, "text": "only shown" }
      """
    Then the text "only shown" is marked
