Feature: CodeBlock
  The code with its name and a copy button in a bar on top. The button copies the code as it is, says
  so beside it, and never takes width from the code.

  Scenario: The copy button names what it copies
    Given the CodeBlock with:
      """
      { "props": { "label": "HTML", "code": "<p class='jn-hint'>Saved, and the long line goes on and on so that a phone has to scroll it sideways</p>" } }
      """
    Then there is a button named "Copy HTML"
    And the button "Copy HTML" is at least 24 px high
    And the text "<p class='jn-hint'>Saved" is shown

  Scenario: It copies the code and says so
    Given the CodeBlock with:
      """
      { "props": { "label": "HTML", "code": "<p class='jn-hint'>Saved, and the long line goes on and on so that a phone has to scroll it sideways</p>" } }
      """
    And the clipboard works
    When I click the button "Copy HTML"
    Then the clipboard holds "<p class='jn-hint'>Saved, and the long line goes on and on so that a phone has to scroll it sideways</p>"
    And the status reads "Copied"
    And "copy" is reported with "<p class='jn-hint'>Saved, and the long line goes on and on so that a phone has to scroll it sideways</p>"

  Scenario: A refused copy says how to copy by hand
    Given the CodeBlock with:
      """
      { "props": { "label": "HTML", "code": "<p class='jn-hint'>Saved, and the long line goes on and on so that a phone has to scroll it sideways</p>" } }
      """
    And the clipboard is blocked
    When I click the button "Copy HTML"
    Then the status reads "Could not copy. Select the text and press Ctrl+C."

  Scenario: On a phone the code keeps the full width and scrolls
    Given the CodeBlock with:
      """
      { "props": { "label": "HTML", "code": "<p class='jn-hint'>Saved, and the long line goes on and on so that a phone has to scroll it sideways</p>" } }
      """
    And the window is 320 px wide
    Then the code "HTML" fills its box and sits below the button "Copy HTML"
    And the code "HTML" scrolls

  Scenario: Wrapping instead of scrolling
    Given the CodeBlock with:
      """
      { "props": { "label": "HTML", "code": "<p class='jn-hint'>Saved, and the long line goes on and on so that a phone has to scroll it sideways</p>", "wrap": true } }
      """
    And the window is 320 px wide
    Then the code "HTML" wraps

  Scenario: Code is highlighted and numbered line by line
    Given the CodeBlock with:
      """
      { "props": { "label": "TypeScript", "language": "ts", "lineNumbers": true, "code": "// Two lines\nconst ready: boolean = 'yes' === 1;" } }
      """
    Then the code "TypeScript" has 2 lines
    And "const" in the code "TypeScript" is marked as keyword
    And "'yes'" in the code "TypeScript" is marked as string
    And "// Two lines" in the code "TypeScript" is marked as comment
    And the code "TypeScript" shows line numbers that are not part of its text

  Scenario: Copying takes the code without line numbers
    Given the CodeBlock with:
      """
      { "props": { "label": "PHP", "language": "php", "lineNumbers": true, "code": "<?php echo $name; ?>" } }
      """
    And the clipboard works
    When I click the button "Copy PHP"
    Then the clipboard holds "<?php echo $name; ?>"

  Scenario: The copy button works with the keyboard, and the code can be scrolled with it
    Given the CodeBlock with:
      """
      { "props": { "label": "HTML", "code": "<p>Saved</p>" } }
      """
    And the clipboard works
    When I focus the button "Copy HTML"
    And I press Enter
    Then the clipboard holds "<p>Saved</p>"
    When I press Tab
    Then the region "HTML" is focused
