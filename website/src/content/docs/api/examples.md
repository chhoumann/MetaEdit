---
title: API examples
description: Copy-paste MetaEdit API integrations, including a Templater task template with Auto Property prompts and two Dataview tables with Done buttons.
sidebar:
  label: "Examples"
---

Three integrations to copy and adapt. Rename the properties to match your vault. See the [API overview](/api/overview/) if `app.plugins.plugins["metaedit"].api` is new to you.

## New task template

**Needs:** [Templater](https://github.com/SilentVoid13/Templater).

Creates a task note whose `Status` and `Priority` come from Auto Property prompts, with task counts that Progress Properties keeps up to date.

```md
<%*
const { autoprop } = app.plugins.plugins["metaedit"].api;
const status = (await autoprop("Status")) ?? "To Do";
const priority = (await autoprop("Priority")) ?? "";
_%>
---
Total: 0
Complete: 0
Incomplete: 0
---
#tasks

Status:: <% status %>
Priority:: <% priority %>
Project::
Due Date::

- [ ] <% tp.file.cursor() %>
```

[`autoprop`](/api/auto-properties/) opens the prompt for `Status`, then `Priority`, and Templater writes the answers into the inline fields. Create Auto Properties named exactly `Status` and `Priority`, and turn Auto Properties on in [settings](/reference/settings/#pick-from-a-list-instead-of-typing). The `??` defaults keep a cancelled prompt from printing `null`.

The `Total`, `Complete`, and `Incomplete` properties are for [Progress Properties](/guides/progress-properties/). Add those three names under "Tracked task counts" and MetaEdit updates them as you check tasks off. The template creates them because MetaEdit only updates properties that exist.

## Complete a task from a Dataview table (Buttons)

**Needs:** [Dataview](https://github.com/blacksmithgu/obsidian-dataview) with JavaScript queries on, and [Buttons](https://github.com/shabegom/buttons).

Shows open `#tasks` notes with a "Done!" button on each row. Clicking it sets that note's `Status` to `Completed`, and the row drops off on the next refresh.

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

[`update`](/api/properties/#update) does the write. Buttons calls `update("Status", "Completed", t.file.path)` on click; `t.file.path` is the vault path, which `update` accepts. `Status` is an inline field, so `update` rewrites every `Status::` in the note. Dataview lowercases field names, which is why the table reads it as `t.status`.

## Complete a task from a Dataview table (plain buttons)

**Needs:** [Dataview](https://github.com/blacksmithgu/obsidian-dataview) with JavaScript queries on.

The same table without Buttons:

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

## Going further

- [Task dashboard](/cookbook/task-dashboard/): the Done button table, plus task counts on project notes.
- [Templater metadata prompts](/cookbook/templater-metadata-prompts/): more `autoprop` templates.
- [Reading tracker](/cookbook/reading-tracker/): status and rating workflows.
