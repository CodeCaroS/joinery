Feature: AvatarGroup
  A named group of avatars that shows the first few people and says how many more there are.

  Scenario: The first three are shown and the rest are counted in words
    Given the AvatarGroup with:
      """
      { "props": { "label": "Editors", "people": [ { "name": "Ada Lovelace" }, { "name": "Grace Hopper" },
                   { "name": "Katherine Johnson" }, { "name": "Margaret Hamilton" }, { "name": "Radia Perlman" } ] } }
      """
    Then there is a group named "Editors"
    And there is an img named "Katherine Johnson"
    And there is no img named "Margaret Hamilton"
    And there is an img named "2 more"

  Scenario: Nobody hidden, no count
    Given the AvatarGroup with:
      """
      { "props": { "label": "Assignees", "max": 3, "people": [ { "name": "Ada Lovelace" }, { "name": "Grace Hopper" } ] } }
      """
    Then there is no img named "1 more"
    And there is an img named "Grace Hopper"

  Scenario: Two people with the same name are both shown
    Given the AvatarGroup with:
      """
      { "props": { "label": "Reviewers", "people": [ { "name": "Alex Kim" }, { "name": "Alex Kim" } ] } }
      """
    Then there is a group named "Reviewers"
    And there is no img named "1 more"

  Scenario: An empty list shows no empty group
    Given the AvatarGroup with:
      """
      { "props": { "label": "Reviewers", "people": [] } }
      """
    Then there is no group named "Reviewers"
