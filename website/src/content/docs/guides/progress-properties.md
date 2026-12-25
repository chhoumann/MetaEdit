---
title: Progress Properties
description: Let MetaEdit count the tasks in a note and keep the totals in its properties.
---

Check off a task, and a few seconds later the note's own properties say 2 of 4 done.
That's useful on its own, and more so when you list your projects in a table and can see how far along each one is.

![A project note whose properties Total, Complete, and Incomplete say 4, 2, and 2, above its checklist](../../../assets/media/progress-note-counts-light.png)
![A project note whose properties Total, Complete, and Incomplete say 4, 2, and 2, above its checklist](../../../assets/media/progress-note-counts-dark.png)

## Set it up

First, tell MetaEdit which properties hold the counts:

1. Open **Settings**, go to **MetaEdit**, and turn on **Progress Properties**.
2. Select **Tracked task counts**, then **+**, and type a property name. Any name works.
3. Choose what it counts: all tasks, completed tasks, or incomplete tasks.

![The Tracked task counts page, with Total, Complete, and Incomplete each set to a kind of count](../../../assets/media/progress-properties-panel-light.png)
![The Tracked task counts page, with Total, Complete, and Incomplete each set to a kind of count](../../../assets/media/progress-properties-panel-dark.png)

Then add those properties to the notes you want counted, with `0` as the value. MetaEdit only fills in properties that are already there, so the rest of your notes stay as they are.

To add one to a whole folder, use [bulk edit](/guides/bulk-edit/).

## What counts as done

Tasks marked `[x]` are complete. Everything else is incomplete, including markers some themes use, like `[/]` and `[-]`. Obsidian may draw a check mark for those, but MetaEdit counts them as unfinished.

Subtasks count like any other task.

## When it updates

As soon as Obsidian has saved and indexed your change, usually a couple of seconds after you stop typing. Opening a note doesn't trigger it, so notes you haven't touched since you turned this on keep their old numbers until you edit them.

Excalidraw drawings are skipped.

## If the numbers don't change

1. Does the note have the property? MetaEdit won't add it.
2. Is the name exactly the same, including upper and lower case?
3. Does the note have properties at the top? It needs at least one, even if your counts are inline fields.
4. Is there a list in the note at all?

There's a full example in the [task dashboard recipe](/cookbook/task-dashboard/).
