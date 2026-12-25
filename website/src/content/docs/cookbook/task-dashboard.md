---
title: A task dashboard with Done buttons
description: Build a Dataview table of open tasks with a Done button that completes them through MetaEdit's API, and keep task counts on project notes.
sidebar:
  label: "Task dashboard"
---

One note lists every open task in your vault. Each has a button, and pressing it marks the task as done, wherever it lives. Your project notes also get running counts of how many tasks are left.

This recipe has some code in it, but you can paste it as is.

## What you need

- MetaEdit on Obsidian 1.13.4 or newer.
- [Dataview](https://github.com/blacksmithgu/obsidian-dataview), with "Enable JavaScript queries" on.
- [Buttons](https://github.com/shabegom/buttons) for the first version of the table. The second needs no extra plugin.
- [Templater](https://github.com/SilentVoid13/Templater), if you want new task notes to ask for their metadata. Optional.

## Step 1: shape the task notes

Each task is a note tagged `#tasks`, with inline fields:

```md
#tasks

Status:: To Do
Project:: [[Website relaunch]]
Due Date:: 2026-07-15

- [ ] Draft the launch copy
- [ ] Review with the team
```

- Give `Status::` a value. `update()` only changes properties that exist; on a note without `Status` it does nothing.
- Dataview lowercases field names and replaces spaces with dashes: `Status::` is `t.status` and `Due Date::` is `t["due-date"]`.

The New task template in [API examples](/api/examples/#new-task-template) creates notes like this.

## Step 2: the dashboard with Buttons

Create a `Task dashboard.md` note with this block:

````md
```dataviewjs
const { update } = app.plugins.plugins["metaedit"].api;
const { createButton } = app.plugins.plugins["buttons"];

dv.table(["Name", "Status", "Project", "Due Date", ""], dv.pages("#tasks")
	.sort((t) => t["due-date"], "desc")
	.where((t) => t.status != "Completed")
	.map((t) => [t.file.link, t.status, t.project, t["due-date"],
		createButton({ app, el: this.container, args: { name: "Done!" }, clickOverride: { click: update, params: ["Status", "Completed", t.file.path] } })]));
```
````

Each row gets a "Done!" button. Clicking it calls `update("Status", "Completed", t.file.path)`, and the row drops off on the next refresh.

## Step 3: the dashboard without Buttons

````md
```dataviewjs
const { update } = app.plugins.plugins["metaedit"].api;

const doneButton = (path) => {
	const button = this.container.createEl("button", { text: "Done!" });
	button.addEventListener("click", async (evt) => {
		evt.preventDefault();
		await update("Status", "Completed", path);
	});
	return button;
};

dv.table(["Name", "Status", "Project", "Due Date", ""], dv.pages("#tasks")
	.sort((t) => t["due-date"], "desc")
	.where((t) => t.status != "Completed")
	.map((t) => [t.file.link, t.status, t.project, t["due-date"], doneButton(t.file.path)]));
```
````

## Why `update()`

- It changes every `Status` field in the note in place and leaves the rest of the note alone. A status is one value, so that's what you want.
- It never creates anything, so a note without `Status` isn't touched.
- Fast double clicks are safe, because MetaEdit queues writes to the same note. See [how writes work](/concepts/write-safety/).

`appendDataviewField()` would be wrong here. It adds another `Status::` line, so Dataview would read `Status` as two values. Use it when you want to collect several values, like log entries. Both are in the [property methods](/api/properties/).

## Step 4: task counts on project notes

1. In MetaEdit's settings, turn on "Progress Properties".
2. Open "Tracked task counts". Add `Total`, `Complete`, and `Incomplete`, and set them to "Total tasks", "Completed tasks", and "Incomplete tasks".

![The "Tracked task counts" settings page listing Total, Complete, and Incomplete, set to Total tasks, Completed tasks, and Incomplete tasks, with a + button to add another](../../../assets/media/progress-properties-panel-light.png)
![The "Tracked task counts" settings page listing Total, Complete, and Incomplete, set to Total tasks, Completed tasks, and Incomplete tasks, with a + button to add another](../../../assets/media/progress-properties-panel-dark.png)

3. Add the three properties to each project note yourself. MetaEdit only updates properties that exist.

```md
---
status: In Progress
Total: 0
Complete: 0
Incomplete: 0
---

- [x] Choose a platform
- [x] Migrate content
- [ ] Draft the launch copy
- [ ] Review with the team
```

A few seconds after you change the note, the counts read `Total: 4`, `Complete: 2`, and `Incomplete: 2`:

![A Website relaunch note whose Total, Complete, and Incomplete properties were updated to 4, 2, and 2 by Progress Properties, above its four-item checklist](../../../assets/media/task-dashboard-note-counts-light.png)
![A Website relaunch note whose Total, Complete, and Incomplete properties were updated to 4, 2, and 2 by Progress Properties, above its four-item checklist](../../../assets/media/task-dashboard-note-counts-dark.png)

:::caution[Rules to remember]
The note needs YAML frontmatter, and names match exactly. Only `[x]` and `[X]` count as complete; `[/]` and `[-]` count as incomplete. Updates run once Obsidian has saved and indexed a change.
:::

The [Progress Properties guide](/guides/progress-properties/) has the full rules.

## Going further

- Drive status from a Kanban board instead: [Kanban-driven project status](/cookbook/kanban-status-sync/).
- Ask for `Status` and `Project` when a task note is created: [Templater metadata prompts](/cookbook/templater-metadata-prompts/).
