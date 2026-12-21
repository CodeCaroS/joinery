Feature: Icon
  An icon beside words is decoration and is not read; an icon that stands alone is an image with a name.

  Scenario: An icon beside words is not read
    Given the Icon with:
      """
      { "props": { "name": "copy" } }
      """
    Then there is no img named "copy"
    And the icon is hidden from screen readers

  Scenario: An icon that stands alone is read by its name
    Given the Icon with:
      """
      { "props": { "name": "search", "label": "Search" } }
      """
    Then there is an img named "Search"

  Scenario: An unknown name draws nothing
    Given the Icon with:
      """
      { "props": { "name": "no-such-icon" } }
      """
    Then the icon is not drawn
