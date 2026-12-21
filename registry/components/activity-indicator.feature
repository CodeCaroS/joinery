Feature: ActivityIndicator
  The glyph is named after its state, or shows its name as text; its shape differs per state.

  Scenario: Without a label the glyph is an image named after the state
    Given the ActivityIndicator with:
      """
      { "props": { "state": "running" } }
      """
    Then there is an img named "Running"

  Scenario: Own names for another language
    Given the ActivityIndicator with:
      """
      { "props": { "state": "failed", "names": { "failed": "Fehlgeschlagen" } } }
      """
    Then there is an img named "Fehlgeschlagen"

  Scenario: A visible label is read as text, the glyph is decoration
    Given the ActivityIndicator with:
      """
      { "props": { "state": "ok", "label": "Transcribed" } }
      """
    Then there is no img named "Transcribed"
    And the text "Transcribed" is shown

  Scenario: An empty label still leaves the glyph named
    Given the ActivityIndicator with:
      """
      { "props": { "state": "ok", "label": "" } }
      """
    Then there is an img named "Done"
