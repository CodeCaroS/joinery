Feature: ImageViewer
  A button opens a picture large in a modal dialog. The picture scrolls in a region of its own, which the
  keyboard reaches. Closing gives the focus back to the button.

  Background:
    Given the ImageViewer with:
      """
      { "props": { "id": "look", "title": "Pricing calculator", "src": "/photos/harbor.svg", "alt": "The sheet with costs and fees", "label": "Look inside" } }
      """

  Scenario: Closed at first, the button says what it opens
    Then the dialog is closed
    And there is a button named "Look inside: Pricing calculator"

  Scenario: The button opens the picture in a modal dialog
    When I click the button "Look inside: Pricing calculator"
    Then the dialog is open
    And the dialog is modal
    And there is a dialog named "Pricing calculator"
    And there is an img named "The sheet with costs and fees"

  Scenario: The keyboard opens it, reaches the picture and closes it
    When I focus the button "Look inside: Pricing calculator"
    And I press Enter
    Then the dialog is open
    When I press Tab until the region "Picture" is focused
    And I press Escape
    Then the dialog is closed
    And the button "Look inside: Pricing calculator" is focused

  Scenario: The close button closes it, and it opens again
    When I click the button "Look inside: Pricing calculator"
    And I click the button "Close"
    Then the dialog is closed
    When I click the button "Look inside: Pricing calculator"
    Then the dialog is open

  Scenario: On a phone the picture scrolls in its region, the dialog fits
    Given the window is 320 px wide
    When I click the button "Look inside: Pricing calculator"
    Then the dialog "Pricing calculator" fits in the window
    And the region "Picture" scrolls sideways
