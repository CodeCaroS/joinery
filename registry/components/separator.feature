Feature: Separator
  A thin line between groups. Decorative lines stay out of what screen readers announce; a real separator
  is announced between the groups it divides, upright when it stands in a row.

  Scenario: A decorative line is not announced
    Given the Separator with:
      """
      { "props": {} }
      """
    Then screen readers find no separator
    And the separator is across

  Scenario: A real separator is announced, upright in a row
    Given the Separator with:
      """
      { "props": { "decorative": false, "vertical": true } }
      """
    Then screen readers find one separator
    And the separator is upright
