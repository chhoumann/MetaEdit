---
title: Settings reference
description: Every MetaEdit setting with its name, description, default, and behavior, in the order the settings tab shows them.
sidebar:
  label: "Settings"
---

MetaEdit's settings are under Settings, in the "MetaEdit" tab. The tab has three groups: "Editing", "Menu", and "Automation".

![The MetaEdit settings tab with its three groups: Editing, Menu, and Automation](../../../assets/media/settings-tab-light.png)
![The MetaEdit settings tab with its three groups: Editing, Menu, and Automation](../../../assets/media/settings-tab-dark.png)

- **Changes save right away.** There's no Save button. If a save fails, you see "MetaEdit could not save the setting: {reason}" and the change is undone.
- **Rows with a count open a page.** Click one to open its list, and use the back arrow to return. A feature's list row only shows while the feature is on.
- **Obsidian's settings search finds every MetaEdit setting.**
- Settings are stored in `.obsidian/plugins/metaedit/data.json` in your vault.

## Defaults

| Setting | Default | Takes effect |
| --- | --- | --- |
| "Edit mode" | "One value" | Right away |
| "Auto properties" | Off | Right away |
| "Right-click menu" | On | Right away |
| "Hide properties" | Off | Next time the picker opens |
| "Hide file tags" | Off | Next time the picker opens |
| "Progress properties" | Off | Right away |
| "Kanban board helper" | Off | Right away |

## Editing

### Edit mode

- **Description:** "Whether property values are saved as one value or as a list."
- **Options:** "One value" (default), "List", "List for chosen properties".

Decides whether inline fields and nested YAML values are edited as one value or as a list. It also shapes new YAML values on a few paths. See [lists and multi-values](/guides/lists-and-multi-values/#edit-mode-and-the-list-editor).

![The Editing settings group with Edit mode set to "List for chosen properties", the List properties row showing 2, Auto properties turned on, and the Preset values row](../../../assets/media/edit-mode-some-multi-light.png)
![The Editing settings group with Edit mode set to "List for chosen properties", the List properties row showing 2, Auto properties turned on, and the Preset values row](../../../assets/media/edit-mode-some-multi-dark.png)

:::note[What Edit mode doesn't affect]
YAML properties you edit or create with Obsidian's widgets. A top-level YAML list always opens the list widget. An [Auto Property](/guides/auto-properties/) set to "Single" or "Multi" also ignores Edit mode.
:::

### List properties

Shown while "Edit mode" is "List for chosen properties". These properties are lists; everything else is one value.

- **+** ("Add property") asks for a name. Blank names and duplicates are ignored.
- **x** removes a row.

Names match exactly, including case. The list is kept when you switch to another mode.

### Auto properties

- **Description:** "Pick from preset values when you edit these properties."
- **Default:** off.

Turns on [Auto Properties](/guides/auto-properties/), lists of values to pick from when you edit or create a matching property. While it's off, no Auto Property opens anywhere, and the API's `autoprop()` returns `null`.

### Preset values

Shown while "Auto properties" is on. Its count is the number of Auto Properties.

![The "Preset values" settings page with two Auto Property cards: status (Single) with the description "Where this book is in your reading." and the values To Read, Reading, Finished, and Abandoned, and genres (Multi) with five values](../../../assets/media/autoprop-settings-light.png)
![The "Preset values" settings page with two Auto Property cards: status (Single) with the description "Where this book is in your reading." and the values To Read, Reading, Finished, and Abandoned, and genres (Multi) with five values](../../../assets/media/autoprop-settings-dark.png)

With none defined, the page says "No auto properties yet. Add one to define a reusable set of values for a property." Each Auto Property is a card:

| Control | Details |
| --- | --- |
| Name | Placeholder "Property name". Matches property names exactly, including case |
| Type | "Single" or "Multi". New Auto Properties start as "Single" |
| Remove | Trash icon, "Remove this auto property" |
| Description | Placeholder "Description (shown when you pick a value) - optional" |
| "Values" | One box per value, placeholder "Value (or paste a list)", each with an **x** to remove it |
| "Add value" | Adds an empty value box |

"Add auto property" at the bottom adds a card. There's no reordering.

Pasting into a value box splits the text into values: on lines if it has line breaks, otherwise on commas. Values are trimmed, blanks are dropped, and duplicates are skipped.

If a save fails, the change is undone and you see "MetaEdit could not save the Auto Properties setting: {reason}".

## Menu

### Right-click menu

- **Description:** "Show Edit Meta when you right-click a note, link, or note property."
- **Default:** on.

Controls every MetaEdit right-click item: "Edit Meta" on notes, links, and properties, and both bulk edit items. Turning it off removes them right away. See [commands and menus](/reference/commands-and-menus/#right-click-menus).

### Hide properties

- **Description:** "Leave chosen properties out of the property menu."
- **Default:** off.

Hides rows from the [property picker](/reference/commands-and-menus/#the-property-picker) and from the property right-click menu. While it's off, nothing is hidden and the two rows below aren't shown.

![The Menu settings group with Right-click menu and Hide properties turned on, the Hide file tags toggle, and the Hidden properties row showing 1](../../../assets/media/edit-meta-menu-panel-light.png)
![The Menu settings group with Right-click menu and Hide properties turned on, the Hide file tags toggle, and the Hidden properties row showing 1](../../../assets/media/edit-meta-menu-panel-dark.png)

Hiding never changes your notes. Hidden keys still count as taken when you create a property, so you can't add a duplicate by accident.

:::note[Upgrading from an older version]
This setting used to be called "Ignored Properties", and it's still stored as `IgnoredProperties` in `data.json`. Old versions hid listed properties even with the toggle off. So the first time a newer MetaEdit loads, it turns the toggle on once if you had properties listed, so nothing that was hidden appears. Turn it off if you don't want it; it won't turn itself back on.
:::

### Hide file tags

- **Description:** "A frontmatter tags property stays in the menu."
- **Default:** off. Shown while "Hide properties" is on.

Hides body `#tag` rows from the picker. A frontmatter `tags` property stays.

### Hidden properties

Shown while "Hide properties" is on. Properties to hide from the picker.

- **+** ("Add property") asks for a name. Blank names and duplicates are ignored.
- **x** removes a row.

A property is hidden when its name matches exactly, including case. There are no wildcards.

## Automation

### Progress properties

- **Description:** "Keep task counts in a note's properties up to date."
- **Default:** off.

Turns on [Progress Properties](/guides/progress-properties/). Takes effect right away.

### Tracked task counts

Shown while "Progress properties" is on. Each row pairs a property name with a count.

![The "Tracked task counts" settings page listing Total, Complete, and Incomplete, set to Total tasks, Completed tasks, and Incomplete tasks, with a + button to add another](../../../assets/media/progress-properties-panel-light.png)
![The "Tracked task counts" settings page listing Total, Complete, and Incomplete, set to Total tasks, Completed tasks, and Incomplete tasks, with a + button to add another](../../../assets/media/progress-properties-panel-dark.png)

- **+** ("Add property") asks for a name. Blank names and duplicates are ignored. New rows count "Total tasks".
- Each row's dropdown has "Total tasks", "Completed tasks", and "Incomplete tasks".
- **x** removes a row.

Names match exactly, including case, and MetaEdit only updates properties a note already has. In `data.json` the counts are stored as `Total Tasks`, `Completed Tasks`, and `Incomplete Tasks`.

### Kanban board helper

- **Description:** "When a card moves to another lane, update a property in the note it links to."
- **Default:** off.

Turns on the [Kanban board helper](/guides/kanban-helper/). Takes effect right away.

### Boards

Shown while "Kanban board helper" is on. Each row is one board.

![The "Boards" settings page with the Editorial calendar board, "Lanes: Ideas, Drafting, Published" under its name, and status in its property field](../../../assets/media/kanban-helper-panel-light.png)
![The "Boards" settings page with the Editorial calendar board, "Lanes: Ideas, Drafting, Published" under its name, and status in its property field](../../../assets/media/kanban-helper-panel-dark.png)

- **+** ("Add board") lists Markdown notes with a `kanban-plugin` frontmatter key that you haven't added. In practice, those are boards made with the Kanban plugin. If there are none, you see "MetaEdit found no other Kanban boards in this vault."
- Each row shows the board's file name, with "Lanes: {headings}" under it. A board with no headings shows "No lanes yet.", and a board whose file is gone shows "Board not found."
- Each row has a field, "Property in linked notes", for the property to update in the notes the cards link to.
- **x** removes a row.

## Related pages

- [Commands and menus](/reference/commands-and-menus/)
- [Notices and error messages](/reference/notices/)
- [Troubleshooting](/help/troubleshooting/)
