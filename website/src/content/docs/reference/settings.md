---
title: Settings
description: What each MetaEdit setting is for, when you'd want it, and where to find it.
---

MetaEdit works fine with its settings untouched. Come here when you want it to do more: offer you a list of values, count your tasks, or follow a Kanban board.

Open **Settings** in Obsidian and choose **MetaEdit** under Community plugins. There's no save button. Everything takes effect as you change it.

![The MetaEdit settings, with three groups: Editing, Menu, and Automation](../../../assets/media/settings-tab-light.png)
![The MetaEdit settings, with three groups: Editing, Menu, and Automation](../../../assets/media/settings-tab-dark.png)

| If you want to | Turn on |
| --- | --- |
| Pick values instead of typing them | [Auto properties](#auto-properties) |
| Edit an inline field one value at a time | [Edit mode](#edit-mode) |
| Tidy up a crowded menu | [Hide properties](#hide-properties) |
| Keep task counts in your notes | [Progress properties](#progress-properties) |
| Update notes when their Kanban card moves | [Kanban board helper](#kanban-board-helper) |

A row with a number and an arrow, like **Preset values**, opens a page of its own. Some rows only show up once the setting above them is on.

## Editing

![The Editing group, with Edit mode, List properties, Auto properties, and Preset values](../../../assets/media/edit-mode-some-multi-light.png)
![The Editing group, with Edit mode, List properties, Auto properties, and Preset values](../../../assets/media/edit-mode-some-multi-dark.png)

### Edit mode

An inline field like `genres:: sci-fi, classics` could be one value or two. This setting tells MetaEdit which.

Leave it on **One value** and you edit the text as a whole. **List** splits every inline field at the commas, so you can change one item at a time. **List for chosen properties** does that only for the names you add under **List properties**, which is what most people want.

Lists at the top of a note always show as chips, whatever you choose here. [Lists and multi-values](/guides/lists-and-multi-values/) has the details.

### Auto properties

Turn this on to pick from your own list of values when you edit a property, instead of typing the same words again. It's off until you want it.

You write the lists under **Preset values**.

### Preset values

Each card is one property and the values it can have.

![Two cards on the Preset values page: status, set to Single, and genres, set to Multi](../../../assets/media/autoprop-settings-light.png)
![Two cards on the Preset values page: status, set to Single, and genres, set to Multi](../../../assets/media/autoprop-settings-dark.png)

Give the card the property's exact name, then choose **Single** if a note should have one of the values, or **Multi** if it can have several. The description is a note to yourself that shows up while you're picking.

To add many values at once, paste a list into a value box. New cards and values go at the bottom, and you can't rearrange them, so add them in the order you want to see them.

The [Auto Properties guide](/guides/auto-properties/) walks through an example.

## Menu

![The Menu group, with Right-click menu, Hide properties, Hide file tags, and Hidden properties](../../../assets/media/edit-meta-menu-panel-light.png)
![The Menu group, with Right-click menu, Hide properties, Hide file tags, and Hidden properties](../../../assets/media/edit-meta-menu-panel-dark.png)

### Right-click menu

This is what puts **Edit Meta** in the menu when you right-click a note or a link, and what makes [bulk edit](/guides/bulk-edit/) available on folders. It's on from the start.

If you turn it off, bulk edit goes too, since the right-click menu is the only way to reach it.

### Hide properties

Some properties are never yours to edit, like `cssclasses` or an ID another plugin added. Turn this on and list them under **Hidden properties**, and they stop taking up space in the menu.

Hiding only affects the menu. The properties stay in your notes, and you still can't add a second one with the same name.

### Hide file tags

Every tag in your text gets a row in the menu. If you have a lot of them and never rename them from there, this clears them out. The `tags` property at the top of the note stays.

You'll find this once **Hide properties** is on.

### Hidden properties

Add a name with **+** and remove it with **x**. Names have to match exactly, including upper and lower case.

## Automation

These two work in the background. Both only change properties a note already has, so nothing happens to the rest of your vault when you turn them on.

![The Automation group, with Progress properties, Tracked task counts, Kanban board helper, and Boards](../../../assets/media/automation-panel-light.png)
![The Automation group, with Progress properties, Tracked task counts, Kanban board helper, and Boards](../../../assets/media/automation-panel-dark.png)

### Progress properties

Counts the tasks in a note and writes the totals into its properties, a few seconds after you change it.

Under **Tracked task counts**, add a property name and choose what it should hold: all tasks, completed tasks, or incomplete tasks. The [Progress Properties guide](/guides/progress-properties/) explains what counts as done.

### Kanban board helper

When you move a card to another lane, this writes the lane's name into the note the card links to.

Under **Boards**, add your board with **+** and type the property to update. If your board isn't offered, it's either on the list already or wasn't made with the Kanban plugin. The [Kanban guide](/guides/kanban-helper/) covers the rest.

## Moving your settings to another vault

MetaEdit keeps its settings in `.obsidian/plugins/metaedit/data.json` inside your vault. Copy that file to the same place in the other vault and restart Obsidian. If you sync the `.obsidian` folder, they come along by themselves.
