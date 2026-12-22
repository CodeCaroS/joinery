Feature: ChatComposer
  With a keyboard, Enter sends the trimmed text and Shift+Enter adds a line; on touch screens Enter adds a
  line and only the button sends. Nothing empty is sent, and the focus stays in the field.

  Background:
    Given the ChatComposer with:
      """
      { "props": { "id": "message", "label": "Message to Ana" } }
      """

  Scenario: The field says how it sends
    Then the textbox "Message to Ana" is described by "Enter sends, Shift+Enter adds a line"

  Scenario: Enter sends the message and empties the field
    When I type " Hello Ana " into the textbox "Message to Ana"
    And I press Enter
    Then "send" is reported with "Hello Ana"
    And the textbox "Message to Ana" is empty
    And the textbox "Message to Ana" is focused

  Scenario: The button sends too
    When I type "On my way" into the textbox "Message to Ana"
    And I click the button "Send"
    Then "send" is reported with "On my way"
    And the textbox "Message to Ana" is empty
    And the textbox "Message to Ana" is focused

  Scenario: An empty message is not sent
    When I focus the textbox "Message to Ana"
    And I press Enter
    Then "send" is not reported

  Scenario: Shift+Enter adds a line instead of sending
    When I type "First line" into the textbox "Message to Ana"
    And I press Shift+Enter
    Then "send" is not reported

  Scenario: Nothing is sent while an input method is composing
    When I type "こんにちは" into the textbox "Message to Ana"
    And I press Enter while an input method is composing
    Then "send" is not reported

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the ChatComposer with:
      """
      {"props": {"id": "message-icon", "label": "Message to Ana", "iconEnd": "arrow-right"}}
      """
    Then the button "Send" shows an icon after its label
