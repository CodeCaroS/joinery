Feature: ListRow
  One item of a queue: its state in words, the title, where it comes from, progress, an error with a hint, actions.

  Scenario: A running item shows its progress, named after it
    Given the ListRow with:
      """
      { "props": { "state": "running", "stateLabel": "Running", "title": "Interview", "href": "#r42", "source": "tiktok.com", "progress": 40 } }
      """
    Then the text "Running" is shown
    And there is a link named "Interview"
    And the progressbar "Interview: progress" reports 40

  Scenario: Progress of unknown amount
    Given the ListRow with:
      """
      { "props": { "state": "running", "stateLabel": "Running", "title": "Interview", "progress": null } }
      """
    Then there is a progressbar named "Interview: progress"

  Scenario: A failed item says what went wrong and offers an action
    Given the ListRow with:
      """
      { "props": { "state": "failed", "stateLabel": "Failed", "title": "Lecture 7", "error": "The file has no audio track.", "hint": "Check the export, then retry." },
        "child": { "tag": "button", "text": "Retry" } }
      """
    Then the text "The file has no audio track." is shown
    And the text "Check the export, then retry." is shown
    And there is a button named "Retry"
    And there is no link named "Lecture 7"

  Scenario: No progress bar unless asked
    Given the ListRow with:
      """
      { "props": { "stateLabel": "Waiting", "title": "Recipe video" } }
      """
    Then there is no progressbar named "Recipe video: progress"

  Scenario: An icon beside the label is decoration, the label stays the name
    Given the ListRow with:
      """
      {"props": {"state": "running", "stateLabel": "Running", "title": "Interview, part 2", "href": "/r/42", "source": "tiktok.com/@codecaros", "progress": 40, "iconStart": "play"}}
      """
    Then the link "Interview, part 2" shows an icon before its label
