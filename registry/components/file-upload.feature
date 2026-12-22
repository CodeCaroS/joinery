Feature: FileUpload
  The drop zone is a label around a real file input: choosing and dropping both report the files.
  Each file shows its state in words; a failed one can be retried without choosing it again.

  Scenario: Choosing files reports them
    Given the FileUpload with:
      """
      { "props": { "label": "Add videos", "hint": "or drop them here" } }
      """
    When I choose the files "clip.mp4, intro.mov" in "Add videos or drop them here"
    Then "add" is reported with "clip.mp4, intro.mov"

  Scenario: Dropping files reports them
    Given the FileUpload with:
      """
      { "props": { "label": "Add videos" } }
      """
    When I drop the files "clip.mp4" on "Add videos"
    Then "add" is reported with "clip.mp4"

  Scenario: The picker opens from the keyboard
    Given the FileUpload with:
      """
      { "props": { "label": "Add videos" } }
      """
    When I press Tab
    Then the file input "Add videos" is focused

  Scenario: Each file shows its state, progress and error
    Given the FileUpload with:
      """
      { "props": { "label": "Add videos", "files": [
          { "id": "a", "name": "clip.mp4", "size": 12400000, "state": "uploading", "progress": 40 },
          { "id": "b", "name": "intro.mov", "state": "failed", "error": "The connection dropped." } ] } }
      """
    Then the progressbar "clip.mp4" reports 40
    And the text "Uploading" is shown
    And the text "The connection dropped." is shown
    When I click the button "Retry intro.mov"
    Then "retry" is reported with "b"

  Scenario: Remove is offered when removable
    Given the FileUpload with:
      """
      { "props": { "label": "Add videos", "removable": true, "files": [ { "id": "c", "name": "talk.mp4", "state": "done" } ] } }
      """
    When I click the button "Remove talk.mp4"
    Then "remove" is reported with "c"

  Scenario: A status line says how many finished and failed
    Given the FileUpload with:
      """
      { "props": { "label": "Add videos", "files": [{ "id": "a", "name": "talk.mp4", "state": "done" }, { "id": "b", "name": "intro.mov", "state": "failed", "error": "Too large" }, { "id": "c", "name": "clip.mp4", "state": "uploading", "progress": 40 }] } }
      """
    Then the last status reads "1 of 3 uploaded, 1 failed: intro.mov (Too large)"
