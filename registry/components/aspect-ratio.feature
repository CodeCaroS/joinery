Feature: AspectRatio
  A box that keeps its ratio; the picture inside keeps its text alternative.

  Scenario: The picture inside is named by its own alt text
    Given the AspectRatio with:
      """
      { "props": { "ratio": "16/9" }, "child": { "tag": "img", "attrs": { "src": "data:image/gif;base64,R0lGODlhAQABAAAAACw=", "alt": "A city skyline at night" } } }
      """
    Then there is an img named "A city skyline at night"
