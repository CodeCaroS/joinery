Feature: Tabs
  A tab list over panels of one page (APG tabs pattern). One tab is selected and shows its panel; a click,
  or the arrow keys with automatic activation, select another and report it. Only the selected tab is in
  the Tab order, and every panel stays in the page.

  Background:
    Given the Tabs with:
      """
      { "props": { "id": "account", "label": "Account",
                   "tabs": [ { "value": "profile", "label": "Profile", "content": "Name and picture" },
                             { "value": "security", "label": "Security", "content": "Password" },
                             { "value": "billing", "label": "Billing", "content": "Invoices" } ] } }
      """

  Scenario: The first tab is selected and its panel shown
    Then there is a tablist named "Account"
    And the tab "Profile" has "aria-selected" set to "true"
    And the tab "Security" has "aria-selected" set to "false"
    And there is a tabpanel named "Profile"
    And there is no tabpanel named "Security"

  Scenario: Clicking a tab selects it and shows its panel
    When I click the tab "Security"
    Then "change" is reported with "security"
    And the tab "Security" has "aria-selected" set to "true"
    And there is a tabpanel named "Security"
    And there is no tabpanel named "Profile"

  Scenario: Tab enters on the selected tab and goes on to the panel
    When I press Tab
    Then the tab "Profile" is focused
    When I press Tab
    Then the tabpanel "Profile" is focused

  Scenario: The arrow keys move, wrap and select
    When I focus the tab "Profile"
    And I press ArrowRight
    Then the tab "Security" is focused
    And "change" is reported with "security"
    When I press ArrowLeft
    And I press ArrowLeft
    Then the tab "Billing" is focused
    And the tab "Billing" has "aria-selected" set to "true"

  Scenario: Home and End jump to the first and last tab
    When I focus the tab "Profile"
    And I press End
    Then the tab "Billing" is focused
    When I press Home
    Then the tab "Profile" is focused

  Scenario: Only the selected tab is in the Tab order
    When I click the tab "Billing"
    Then the tab "Billing" has "tabindex" set to "0"
    And the tab "Profile" has "tabindex" set to "-1"

  Scenario: With manual activation the arrow keys only move focus
    Given the Tabs with:
      """
      { "props": { "id": "code", "label": "Example code", "activation": "manual",
                   "tabs": [ { "value": "react", "label": "React", "content": "React code" },
                             { "value": "vue", "label": "Vue", "content": "Vue code" } ] } }
      """
    When I focus the tab "React"
    And I press ArrowRight
    Then the tab "Vue" is focused
    And "change" is not reported
    And the tab "React" has "aria-selected" set to "true"
    When I press Enter
    Then "change" is reported with "vue"
    And there is a tabpanel named "Vue"

  Scenario: Hidden panels stay in the page
    When I click the tab "Billing"
    Then the page keeps the panel of "Profile", hidden

  Scenario: Right to left swaps the arrow keys
    Given the page runs right to left
    When I focus the tab "Profile"
    And I press ArrowLeft
    Then the tab "Security" is focused

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the Tabs with:
      """
      {"props": {"id": "account-icons", "label": "Account", "tabs": [{"value": "profile", "label": "Profile", "content": "Name, picture and the e-mail address others see.", "iconStart": "user"}, {"value": "security", "label": "Security", "content": "Password and two-step sign-in.", "iconStart": "eye-closed"}, {"value": "billing", "label": "Billing", "content": "Plan, invoices and payment method.", "iconStart": "calendar"}]}}
      """
    Then the tab "Profile" shows an icon before its label
