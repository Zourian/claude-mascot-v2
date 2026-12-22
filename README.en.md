# Claude Mascot v2: all the details

*[Front page](README.md) | [En español](README.es.md)*

The kitty from the “Gatita pixel” widget, living above the prompt bar in Claude Code. She uses the
widget's sprites. The laptop and checklist poses are put together from pieces of those same
sprites, and the side-view walk (20 frames) is adapted from a reference sheet to the same pixel
size and palette.

She speaks Spanish until you type `/gatita english`; `/gatita español` takes her back. She remembers
it for your next sessions.

- When nothing is going on she strolls along the band and does things of her own; after five quiet
  minutes she falls asleep. While Claude or its agents work, she doesn't walk.
- She types on her laptop while you type, and when Claude edits or runs commands. She takes out
  her tablet when Claude reads or searches, thinks while it thinks and celebrates when it is done.
- She tells you when a permission or a question is waiting for you.
- When Claude launches agents she splits: one copy per agent, which does what its agent does and
  joins her again at the end. With ultracode (a workflow's agents) she says so and stars come out.
  She draws up to eight copies, depending on the width, and shows how many agents there are.
- While anything is still running, in the background too, she stays awake; of those tasks she only
  checks whether any is left. With agents and nothing else to do, she manages them with her
  checklist and now and then plans, takes notes, reviews or cheers them on.
- When split, each one has a sign at her feet saying what she is doing. If there are too many to
  fit, they move closer and the signs go away. Hover over one to see her task and what she is doing.
- The button on the right pets her and keeps count.
- `/gatita` hides her or brings her back. Also: `full`, `peek`, `hidden`, `still`, `animated`,
  `walk`, `pet`, `split 5` to see her split without launching agents, and `ultra` to see the
  ultracode line. The Spanish words work too.

## The ultracode line

In the app, a purple pixel line runs around the edge of the band, behind the kitty, while ultracode
is on or in use:

- with ultracode mode on in the session, until it is turned off;
- with the word “ultracode” in a message, until that turn ends;
- while Claude uses the `Workflow` tool or a workflow's agents are working (in the `split` demo
  too).

`/gatita ultra` shows it for twelve seconds without using ultracode. If it is on, the command
removes it, unless a workflow's agents are working. With `still` it doesn't move.

To know this she looks at four things, and none of them leaves your computer through her:

- The type of each note Claude Code adds to the conversation by itself, and whether it is an
  agent's. Three matter: `ultra_effort_enter`, `ultra_effort_exit` and `workflow_keyword_request`.
  Those notes arrive with their content, which she neither reads nor keeps.
- The `ultracode` setting: at startup, when a turn starts, when you start typing, when the session
  changes and each time the app rereads the settings. She uses no other setting.
- What `/effort` answers and, if it answers nothing, what it was asked.
- When the `Workflow` tool starts and ends, and which agents belong to a workflow.

If the mode is turned on or off some other way, the line changes with the next message.

## What she knows

She knows that a key was pressed, which agents there are and which tool each one uses. She also
shows the short description Claude gave each agent's task, which is neither stored nor sent. She
doesn't read what you type or the conversation, and she sends nothing: she only stores the pet
count and your preferences.
