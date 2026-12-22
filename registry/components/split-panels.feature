Feature: SplitPanels
  A window splitter: the separator moves with the arrow keys, Home, End and Enter, and says its share.

  Background:
    Given the window is 1024 px wide
    And the SplitPanels with:
      """
      { "props": { "id": "mail", "label": "Resize the list", "start": "Inbox", "end": "Message", "value": 40 } }
      """

  Scenario: The arrow keys move the separator by one step
    When I focus the separator "Resize the list"
    And I press ArrowRight
    Then the separator "Resize the list" has "aria-valuenow" set to "45"
    And "change" is reported with 45
    When I press ArrowLeft
    And I press ArrowLeft
    Then the separator "Resize the list" has "aria-valuenow" set to "35"

  Scenario: Home and End go to the limits
    When I focus the separator "Resize the list"
    And I press End
    Then the separator "Resize the list" has "aria-valuenow" set to "80"
    When I press Home
    Then the separator "Resize the list" has "aria-valuenow" set to "20"

  Scenario: Enter shrinks the first pane, and Enter again puts it back
    When I focus the separator "Resize the list"
    And I press ArrowRight
    And I press Enter
    Then the separator "Resize the list" has "aria-valuenow" set to "20"
    When I press Enter
    Then the separator "Resize the list" has "aria-valuenow" set to "45"

  Scenario: A click on the separator does what Enter does, without dragging
    When I click the separator "Resize the list"
    Then the separator "Resize the list" has "aria-valuenow" set to "20"
    When I click the separator "Resize the list"
    Then the separator "Resize the list" has "aria-valuenow" set to "40"

  Scenario: The separator can be reached with Tab
    Then the separator "Resize the list" can be reached with Tab

  Scenario: Right to left swaps the arrow keys
    Given the page runs right to left
    When I focus the separator "Resize the list"
    And I press ArrowLeft
    Then the separator "Resize the list" has "aria-valuenow" set to "45"

  Scenario: Dragging the separator sets the share, within min and max
    When I drag the separator "Resize the list" to 60 percent
    Then the separator "Resize the list" has "aria-valuenow" set to "60"
    And the separator "Resize the list" has "aria-valuetext" set to "60%"
    And "change" is reported with 60
    When I drag the separator "Resize the list" to 95 percent
    Then the separator "Resize the list" has "aria-valuenow" set to "80"

  Scenario: Dragging in right to left follows the pointer
    Given the page runs right to left
    When I drag the separator "Resize the list" to 70 percent
    Then the separator "Resize the list" has "aria-valuenow" set to "70"

  Scenario: A tap on an arrow moves the separator one step, without dragging
    When I tap the arrow after the line of the separator "Resize the list"
    Then the separator "Resize the list" has "aria-valuenow" set to "45"
    And "change" is reported with 45
    When I tap the arrow before the line of the separator "Resize the list"
    And I tap the arrow before the line of the separator "Resize the list"
    Then the separator "Resize the list" has "aria-valuenow" set to "35"

  Scenario: The arrows stop at the limits
    When I focus the separator "Resize the list"
    And I press End
    And I tap the arrow after the line of the separator "Resize the list"
    Then the separator "Resize the list" has "aria-valuenow" set to "80"
    And the separator "Resize the list" has "data-at" set to "max"

  Scenario: An unsteady press is still a tap
    When I press the arrow after the line of the separator "Resize the list" and move 3 px sideways
    Then the separator "Resize the list" has "aria-valuenow" set to "45"
    When I press the line of the separator "Resize the list" and move 3 px sideways
    Then the separator "Resize the list" has "aria-valuenow" set to "20"

  Scenario: Sliding off an arrow does nothing
    When I press the arrow after the line of the separator "Resize the list" and move 300 px down
    Then the separator "Resize the list" has "aria-valuenow" set to "40"

  Scenario: A drag may begin on an arrow
    When I press the arrow after the line of the separator "Resize the list" and move 102 px sideways
    Then the separator "Resize the list" has "aria-valuenow" set to "50"

  Scenario: The arrows follow the reading direction
    Given the page runs right to left
    When I tap the arrow after the line of the separator "Resize the list"
    Then the separator "Resize the list" has "aria-valuenow" set to "45"

  Scenario: Enter after the arrows reached the limit goes back to the last share
    When I press the arrow after the line of the separator "Resize the list" and move 3 px sideways
    And I press Enter
    And I press Enter
    Then the separator "Resize the list" has "aria-valuenow" set to "45"
