Feature: ChatLog
  The messages in a log that names its author for each; attachments are links.

  Background:
    Given the ChatLog with:
      """
      { "props": { "label": "Chat with Ana", "messages": [ { "id": "1", "author": "Ana", "text": "Did you sort the photos?", "time": "14:02" }, { "id": "2", "author": "You", "own": true, "text": "Yes, they are in the folder.", "time": "14:05", "attachments": [ { "name": "photos.zip", "href": "#photos", "size": "24 MB" } ] } ] } }
      """

  Scenario: The conversation is a named log of messages
    Then there is a log named "Chat with Ana"
    And the text "Did you sort the photos?" is shown
    And the text "Ana" is read
    And the text "You" is read

  Scenario: An attachment is a link to the file
    Then the link "photos.zip 24 MB" leads to "#photos"
