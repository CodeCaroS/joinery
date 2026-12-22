Feature: Button
  A button runs its action once per click. While it is loading or disabled it ignores clicks,
  but stays in the tab order so its state and the reason can be read.

  Scenario: A click runs the action
    Given the Button with:
      """
      { "props": {}, "text": "Save changes" }
      """
    When I click the button "Save changes"
    Then "click" is reported 1 time

  Scenario: A loading button ignores clicks and keeps its width
    Given the Button with:
      """
      { "props": {}, "text": "Export" }
      """
    And I note the width of the button "Export"
    When the app sets "loading" to true
    Then the button "Export" has "aria-busy" set to "true"
    And the button "Export" keeps its width
    When I double-click the button "Export"
    Then "click" is not reported

  Scenario: A disabled button ignores clicks but can still be focused
    Given the Button with:
      """
      { "props": { "disabled": true }, "text": "Publish" }
      """
    When I click the button "Publish"
    Then "click" is not reported
    And the button "Publish" has "aria-disabled" set to "true"
    And the button "Publish" can be reached with Tab

  Scenario: Enabling the button again lets clicks through
    Given the Button with:
      """
      { "props": { "disabled": true }, "text": "Publish" }
      """
    When the app sets "disabled" to false
    And I click the button "Publish"
    Then "click" is reported 1 time
    And the button "Publish" has no "aria-disabled"

  Scenario: A small button still meets the minimum target size
    Given the Button with:
      """
      { "props": { "variant": "secondary", "size": "small" }, "text": "Retry" }
      """
    Then the button "Retry" is at least 24 px high

  Scenario: Enter and Space press it, a disabled one ignores both
    Given the Button with:
      """
      { "props": {}, "text": "Save changes" }
      """
    When I focus the button "Save changes"
    And I press Enter
    And I press Space
    Then "click" is reported 2 times
    Given the Button with:
      """
      { "props": { "disabled": true }, "text": "Publish" }
      """
    When I focus the button "Publish"
    And I press Enter
    Then "click" is not reported

  Scenario: A busy submit button sends its form only once
    Given the Button with:
      """
      { "props": { "type": "submit" }, "text": "Pay now" }
      """
    And the component sits in a form
    When I click the button "Pay now"
    And the app sets "loading" to true
    And I double-click the button "Pay now"
    And I focus the button "Pay now"
    And I press Enter
    And I press Enter
    Then the form is sent 1 time

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the Button with:
      """
      {"props": {"iconStart": "add", "iconEnd": "arrow-right"}, "text": "New project"}
      """
    Then the button "New project" shows an icon before its label
