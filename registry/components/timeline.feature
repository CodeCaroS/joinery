Feature: Timeline
  Lanes on one time axis. Every event is a button that says its time range and reports its start;
  overlapping events stack, events that follow each other stay in one row.

  Background:
    Given the Timeline with:
      """
      { "props": { "label": "Said and shown", "duration": 60, "lanes": [
        { "label": "Said", "events": [ { "start": 12, "end": 30, "text": "Three tools" }, { "start": 0, "end": 12, "text": "Hello" } ] },
        { "label": "Shown", "tone": "marker", "events": [ { "start": 5, "end": 15, "text": "Price list" }, { "start": 10, "end": 20, "text": "Only today" } ] }
      ] } }
      """

  Scenario: Every block says its time range
    Then there is a button named "0:12 to 0:30: Three tools"
    And there is a button named "0:05 to 0:15: Price list"

  Scenario: Each lane is a list named after it
    Then the list "Said" has 2 items
    And the list "Shown" has 2 items

  Scenario: Activating a block reports its start
    When I click the button "0:12 to 0:30: Three tools"
    Then "seek" is reported with 12

  Scenario: The keyboard reaches the blocks in time order
    When I focus the button "0:00 to 0:12: Hello"
    And I press Tab
    Then the button "0:12 to 0:30: Three tools" is focused
    When I press Enter
    Then "seek" is reported with 12

  Scenario: Overlapping events stack
    Then the button "0:10 to 0:20: Only today" sits below the button "0:05 to 0:15: Price list"

  Scenario: Events that follow each other share a row
    Then the button "0:12 to 0:30: Three tools" sits beside the button "0:00 to 0:12: Hello"

  Scenario: Short events stay large enough to hit
    Then the button "0:00 to 0:12: Hello" is at least 24 px high

  Scenario: On a phone the time labels stay apart
    Given the window is 320 px wide
    Then no two time labels overlap
