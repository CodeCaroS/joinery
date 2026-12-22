Feature: Card
  One link per card, named by the title. The link's area covers the card, so the picture opens it too;
  the body and actions sit above it and stay usable.

  Background:
    Given the Card with:
      """
      { "props": { "id": "v42", "title": "Why CSS has no parent selector", "href": "/result/42", "duration": "1:25", "meta": "@aniakubow" }, "text": "Found: only shown" }
      """

  Scenario: The title is the one link
    Then there is a link named "Why CSS has no parent selector"
    And there is a heading named "Why CSS has no parent selector"
    And the card has 1 link
    And there is an article named "Why CSS has no parent selector"

  Scenario: The picture opens it too, the body stays above the link
    Then a click on the picture reaches the link "Why CSS has no parent selector"
    And a click on the body does not reach the link

  Scenario: Without a picture it says so, and the duration is read with its label
    Then the text "No preview" is shown
    And the text "Duration 1:25" is shown

  Scenario: The card's one link is reached with Tab
    When I press Tab
    Then the link "Why CSS has no parent selector" is focused

  Scenario: An item without a page has no link
    Given the Card with:
      """
      { "props": { "id": "p7", "title": "Black sand beach", "meta": "Iceland, yesterday" } }
      """
    Then the card has 0 links
    And there is a heading named "Black sand beach"

  Scenario: A crossed-out price is read with its label
    Given the Card with:
      """
      { "props": { "id": "b1", "title": "Small shop bundle", "price": "$29", "comparePrice": "$46", "compareLabel": "Separately" } }
      """
    Then the text "$29" is shown
    And the text "Separately $46" is shown

  Scenario: Without a price nothing is compared
    Given the Card with:
      """
      { "props": { "id": "b2", "title": "Free sample", "comparePrice": "$46" } }
      """
    Then the text "$46" is not shown
