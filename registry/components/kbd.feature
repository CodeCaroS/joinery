Feature: Kbd
  A shortcut in running text: each key a keycap with the platform's sign for the eye, the keys in words for screen readers.

  Scenario: On a Mac the signs are shown and the keys are read in words
    Given the Kbd with:
      """
      { "props": { "shortcut": "Mod+Shift+K", "apple": true } }
      """
    Then the shortcut shows "⌘ ⇧ K" and reads "Command Shift K"

  Scenario: Elsewhere the names are shown
    Given the Kbd with:
      """
      { "props": { "shortcut": "Mod+K", "apple": false } }
      """
    Then the shortcut shows "Ctrl K" and reads "Control K"
