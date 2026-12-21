---
title: "Progress Properties: automatic task counts"
description: Keep task counts in your notes' properties up to date with MetaEdit's Progress Properties, with setup, counting rules, timing, and troubleshooting.
sidebar:
  label: "Progress Properties"
---

Progress Properties keep a note's task counts current. You tell MetaEdit which property holds which count, and a few seconds after you change a note, its counts match its checklist.

It works with YAML properties and inline fields, on desktop and mobile.

## Set it up

1. Open Settings and go to MetaEdit.
2. Turn on "Progress properties". It starts working right away.
3. Click "Tracked task counts".
4. Click **+** ("Add property") and enter a property name. Then choose its count in the row's dropdown: "Total tasks", "Completed tasks", or "Incomplete tasks". New rows start as "Total tasks".
5. Remove a row with its **x**. Changes save as you make them.

![The "Tracked task counts" settings page listing Total, Complete, and Incomplete, set to Total tasks, Completed tasks, and Incomplete tasks, with a + button to add another](../../../assets/media/progress-properties-panel-light.png)
![The "Tracked task counts" settings page listing Total, Complete, and Incomplete, set to Total tasks, Completed tasks, and Incomplete tasks, with a + button to add another](../../../assets/media/progress-properties-panel-dark.png)

Use any names you like: `Total`, `done`, `tasks-left`. Names match exactly, including case, so `Total` won't update a note's `total`.

:::caution[Add the property to each note]
MetaEdit only updates properties that already exist. Add the property to a note first, for example `Total: 0` in frontmatter or `Total:: 0` in the body. Notes without it are skipped.
:::

## Counting rules

| Count | What it counts |
| --- | --- |
| "Total tasks" | Every checklist item, whatever its marker, including nested ones |
| "Completed tasks" | Items marked `[x]` or `[X]` |
| "Incomplete tasks" | Total minus completed |

Custom markers like `[/]`, `[-]`, `[>]`, and `[?]` count as incomplete.

YAML properties get numbers, like `Total: 4`. Inline fields get the number as text, like `Total:: 4`. Only counts that changed are written, and all of a note's counts are written together.

## Example

With `Total`, `Complete`, and `Incomplete` set up as above, take this note:

```md
---
status: In Progress
Total: 0
Complete: 0
Incomplete: 0
---

- [x] Draft copy
- [ ] Design hero
	- [x] Pick imagery
- [/] Migrate DNS
```

A few seconds later the frontmatter reads:

```yaml
---
status: In Progress
Total: 4
Complete: 2
Incomplete: 2
---
```

There are four items, including the nested one. Two are `[x]`. The other two, the unchecked item and the `[/]`, are incomplete. Obsidian's default theme draws `[/]` with a checkmark, but MetaEdit still counts it as incomplete.

![A Website relaunch note whose Total, Complete, and Incomplete properties show 4, 2, and 2 after Progress Properties updated them, above the checklist with its nested sub-task and the in-progress Migrate DNS item, which the default theme draws with a checkmark](../../../assets/media/progress-note-counts-light.png)
![A Website relaunch note whose Total, Complete, and Incomplete properties show 4, 2, and 2 after Progress Properties updated them, above the checklist with its nested sub-task and the in-progress Migrate DNS item, which the default theme draws with a checkmark](../../../assets/media/progress-note-counts-dark.png)

## How and when updates run

Progress Properties and the [Kanban board helper](/guides/kanban-helper/) share one background queue:

- A note is queued when Obsidian reports that it changed. Opening a note does nothing.
- The note must be a Markdown note in the vault, and it must have YAML frontmatter, even if the counts are inline fields.
- Notes with a frontmatter key containing "excalidraw" are skipped, so MetaEdit doesn't fight Excalidraw's auto-save.
- If the note's content is the same as last time, it isn't queued.
- The queue runs 5 seconds after a note joins it. More saves to a queued note don't push that back. A change to a different note restarts the 5 seconds.
- Neither feature creates properties.
- If one note fails, it's logged and the rest of the queue still runs.
- Turning a feature off, or disabling MetaEdit, stops pending updates.

## Troubleshooting

If counts never update, check these in order:

1. The note doesn't have the property yet. Add it.
2. The name doesn't match exactly. `total` and `Total` are different.
3. The note has no YAML frontmatter. Even inline counts need a frontmatter block.
4. Not enough time has passed. Wait about 5 seconds after your change.
5. "Progress properties" is off, or "Tracked task counts" is empty.

A note with no list items at all is left alone. A note with a bulleted list but no checkboxes gets counts of 0.

If an update fails, you see a notice starting with `MetaEdit: (ERROR)`. See the [notices reference](/reference/notices/#progress-properties-and-kanban-board-helper).

For a worked project setup, see the [task dashboard recipe](/cookbook/task-dashboard/).
