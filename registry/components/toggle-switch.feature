Feature: ToggleSwitch
  A switch named by what is on. Clicking or Space flips it and reports the new state; disabled does nothing.

  Scenario: Clicking flips it
    Given the ToggleSwitch with:
      """
      { "props": { "label": "Autoplay videos", "checked": false } }
      """
    Then the switch "Autoplay videos" has "aria-checked" set to "false"
    When I click the switch "Autoplay videos"
    Then "change" is reported with true
    And the switch "Autoplay videos" has "aria-checked" set to "true"

  Scenario: Space works like a click
    Given the ToggleSwitch with:
      """
      { "props": { "label": "Autoplay videos", "checked": true } }
      """
    When I press Tab
    And I press Space
    Then "change" is reported with false

  Scenario: Disabled stays reachable but does not change
    Given the ToggleSwitch with:
      """
      { "props": { "label": "Sync over mobile data", "checked": false, "disabled": true } }
      """
    Then the switch "Sync over mobile data" can be reached with Tab
    When I click the switch "Sync over mobile data"
    Then "change" is not reported
