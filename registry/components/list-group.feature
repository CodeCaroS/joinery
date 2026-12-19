Feature: ListGroup
  A named, counted part of a list, with a link to all of it.

  Background:
    Given the ListGroup with:
      """
      { "props": { "title": "Waiting", "count": 24, "moreHref": "#waiting" }, "child": { "tag": "li", "text": "Recipe video" } }
      """

  Scenario: The heading names the group and its count
    Then there is a heading named "Waiting 24"

  Scenario: The link says how many it leads to
    Then there is a link named "Show all 24"
    And the link "Show all 24" leads to "#waiting"

  Scenario: A smaller heading level
    Given the ListGroup with:
      """
      { "props": { "title": "Done", "level": 3 }, "child": { "tag": "li", "text": "Old video" } }
      """
    Then there is a heading named "Done"
    And there is no link named "Show all"
