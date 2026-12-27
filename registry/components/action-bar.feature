Feature: ActionBar
  The buttons of a long page in a bar that stays at the bottom. They keep their place in the Tab order.

  Background:
    Given the ActionBar with:
      """
      { "props": {}, "child": { "tag": "button", "attrs": { "class": "jn-button jn-button--primary" }, "text": "Save" } }
      """

  Scenario: The button is a full target and can be reached with Tab
    Then the button "Save" is at least 44 px high
    And the button "Save" can be reached with Tab

  Scenario: On a phone the button takes the width
    Given the window is 320 px wide
    Then the button "Save" fits in the window
