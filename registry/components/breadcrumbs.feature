Feature: Breadcrumbs
  The path from home to the current page. Ancestors are links; the current page is marked and is not a link.
  In compact windows only the parent and the current page stay.

  Background:
    Given the Breadcrumbs with:
      """
      { "props": { "items": [ { "href": "#home", "label": "Home" }, { "href": "#components", "label": "Components" },
                              { "label": "Breadcrumbs" } ] } }
      """

  Scenario: The whole trail in a wide window
    Given the window is 1024 px wide
    Then there is a navigation named "Breadcrumb"
    And there is a link named "Home"
    And there is a link named "Components"
    And the text "Breadcrumbs" is marked as the current page
    And there is no link named "Breadcrumbs"

  Scenario: Only the parent in a compact window, as a full touch target
    Given the window is 400 px wide
    Then there is no link named "Home"
    And there is a link named "Components"
    And the link "Components" is at least 44 px high
    And the text "Breadcrumbs" is marked as the current page

  Scenario: Tab reaches the ancestors, not the current page
    Given the window is 1024 px wide
    When I focus the link "Home"
    And I press Tab
    Then the link "Components" is focused

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the Breadcrumbs with:
      """
      {"props": {"items": [{"href": "/", "label": "Home", "iconStart": "home"}, {"href": "/components", "label": "Components"}, {"label": "Breadcrumbs"}]}}
      """
    And the window is 900 px wide
    Then the link "Home" shows an icon before its label
