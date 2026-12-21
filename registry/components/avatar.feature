Feature: Avatar
  A person's picture, or their initials. The avatar is read once by the person's name, whatever loads,
  and a picture that fails leaves the initials.

  Scenario: Without a picture the initials stand for the person
    Given the Avatar with:
      """
      { "props": { "name": "Ada Lovelace" } }
      """
    Then there is an img named "Ada Lovelace"
    And the avatar shows the initials "AL"

  Scenario: A picture that fails to load leaves the initials
    Given the Avatar with:
      """
      { "props": { "name": "Grace Hopper", "src": "/missing/grace.jpg" } }
      """
    Then the avatar shows the initials "GH"
    And there is an img named "Grace Hopper"

  Scenario: Next to the written name it is hidden from screen readers
    Given the Avatar with:
      """
      { "props": { "name": "Grace Hopper", "decorative": true } }
      """
    Then there is no img named "Grace Hopper"
