Feature: Calendar
  One month of days to choose one. The grid is one Tab stop; arrow keys move by day and week and cross
  into other months, PageUp and PageDown move by month. Choosing a day reports it.

  Scenario: Days are read with their full date and what they carry
    Given the Calendar with:
      """
      { "props": { "value": "2026-03-12", "today": "2026-03-13", "marked": ["2026-03-02", "2026-03-09", "2026-03-12"], "disabled": ["2026-03-28"] } }
      """
    Then there is a button named "12 March 2026, has entries"
    And there is a button named "13 March 2026"
    And the day "12 March 2026, has entries" is selected
    And the day "13 March 2026" is not selected
    And the button "13 March 2026" has "aria-current" set to "date"

  Scenario: The grid is one Tab stop, starting at the chosen day
    Given the Calendar with:
      """
      { "props": { "value": "2026-03-12", "today": "2026-03-13", "marked": ["2026-03-02", "2026-03-09", "2026-03-12"], "disabled": ["2026-03-28"] } }
      """
    When I focus the button "Next month"
    And I press Tab
    Then the button "12 March 2026, has entries" is focused

  Scenario: Arrow keys move by day and week, into the next month
    Given the Calendar with:
      """
      { "props": { "value": "2026-03-12", "today": "2026-03-13", "marked": ["2026-03-02", "2026-03-09", "2026-03-12"], "disabled": ["2026-03-28"] } }
      """
    When I focus the button "12 March 2026, has entries"
    And I press ArrowRight
    Then the button "13 March 2026" is focused
    When I press ArrowDown
    Then the button "20 March 2026" is focused
    When I press PageDown
    Then the button "20 April 2026" is focused
    And the text "April 2026" is shown
    And "month" is reported with "2026-04"

  Scenario: Home and End go to the ends of the week, Shift with PageDown a year on
    Given the Calendar with:
      """
      { "props": { "value": "2026-03-12", "today": "2026-03-13", "marked": ["2026-03-02", "2026-03-09", "2026-03-12"], "disabled": ["2026-03-28"] } }
      """
    When I focus the button "12 March 2026, has entries"
    And I press Home
    Then the button "9 March 2026, has entries" is focused
    When I press End
    Then the button "15 March 2026" is focused
    When I press Shift+PageDown
    Then the button "15 March 2027" is focused

  Scenario: The month buttons change the month shown
    Given the Calendar with:
      """
      { "props": { "value": "2026-03-12", "today": "2026-03-13", "marked": ["2026-03-02", "2026-03-09", "2026-03-12"], "disabled": ["2026-03-28"] } }
      """
    When I click the button "Previous month"
    Then the text "February 2026" is shown
    And "month" is reported with "2026-02"
    And the button "Previous month" is focused

  Scenario: Choosing a day reports it
    Given the Calendar with:
      """
      { "props": { "value": "2026-03-12", "today": "2026-03-13", "marked": ["2026-03-02", "2026-03-09", "2026-03-12"], "disabled": ["2026-03-28"] } }
      """
    When I click the button "13 March 2026"
    Then "change" is reported with "2026-03-13"
    And the day "13 March 2026" is selected
    And the day "12 March 2026, has entries" is not selected

  Scenario: Enter chooses the focused day
    Given the Calendar with:
      """
      { "props": { "value": "2026-03-12", "today": "2026-03-13", "marked": ["2026-03-02", "2026-03-09", "2026-03-12"], "disabled": ["2026-03-28"] } }
      """
    When I focus the button "12 March 2026, has entries"
    And I press ArrowLeft
    And I press Enter
    Then "change" is reported with "2026-03-11"
    And the button "11 March 2026" is focused

  Scenario: A disabled day can be reached but not chosen
    Given the Calendar with:
      """
      { "props": { "value": "2026-03-12", "today": "2026-03-13", "marked": ["2026-03-02", "2026-03-09", "2026-03-12"], "disabled": ["2026-03-28"] } }
      """
    Then the button "28 March 2026" has "aria-disabled" set to "true"
    When I click the button "28 March 2026"
    Then "change" is not reported
    And the day "12 March 2026, has entries" is selected

  Scenario: The app chooses another day
    Given the Calendar with:
      """
      { "props": { "value": "2026-03-12", "today": "2026-03-13", "marked": ["2026-03-02", "2026-03-09", "2026-03-12"], "disabled": ["2026-03-28"] } }
      """
    When the app sets "value" to "2026-05-04"
    Then the text "May 2026" is shown
    And the day "4 May 2026" is selected

  Scenario: Days outside min and max cannot be chosen
    Given the Calendar with:
      """
      { "props": { "month": "2026-04", "today": "2026-04-03", "min": "2026-04-01", "max": "2026-04-30", "weekStart": 0 } }
      """
    Then the button "Previous month" has "aria-disabled" set to "true"
    And the button "Next month" has "aria-disabled" set to "true"
    When I focus the button "3 April 2026"
    And I press PageDown
    Then the button "30 April 2026" is focused

  Scenario: Right to left, ArrowLeft moves to the next day
    Given the page runs right to left
    And the Calendar with:
      """
      { "props": { "value": "2026-03-12", "today": "2026-03-13", "marked": ["2026-03-02", "2026-03-09", "2026-03-12"], "disabled": ["2026-03-28"] } }
      """
    When I focus the button "12 March 2026, has entries"
    And I press ArrowLeft
    Then the button "13 March 2026" is focused
