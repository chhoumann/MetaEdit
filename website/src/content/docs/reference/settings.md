---
title: Settings
description: What you can change in MetaEdit, starting from what you want it to do.
---

You don't have to set anything up. The pictures here show MetaEdit as it comes, and everything on this page is optional.

To change something, open **Settings** in Obsidian and choose **MetaEdit** under Community plugins. There's no save button. Changes apply as you make them.

## Editing

![The Editing settings as they come: Edit mode is One value, and Auto Properties is off](../../../assets/media/settings-editing-light.png)
![The Editing settings as they come: Edit mode is One value, and Auto Properties is off](../../../assets/media/settings-editing-dark.png)

### Pick from a list instead of typing

Turn on **Auto Properties**, and MetaEdit offers you your own list of values when you edit a property. No more "In progress" in one note and "in-progress" in another.

You write the lists under **Preset values**, which shows up once the setting is on. Each card is one property:

![Two cards on the Preset values page: status, set to Single, and genres, set to Multi](../../../assets/media/autoprop-settings-light.png)
![Two cards on the Preset values page: status, set to Single, and genres, set to Multi](../../../assets/media/autoprop-settings-dark.png)

Give the card the property's exact name. Choose **Single** if a note should have one of the values, or **Multi** if it can have several. To add many values at once, paste a list into a value box.

You can't rearrange cards or values, so add them in the order you want to see them. The [Auto Properties guide](/guides/auto-properties/) walks through an example.

### Edit an inline field one value at a time

Is `genres:: sci-fi, classics` one value or two? **Edit mode** decides.

On **One value**, you edit the whole text. On **List**, MetaEdit splits every inline field at the commas so you can change one item. Most people who need this want the third choice, **List for chosen properties**, which does it only for the names you add under **List properties**.

Lists at the top of a note always show their values separately, whatever you choose here. [Lists and multi-values](/guides/lists-and-multi-values/) has the details.

## Menu

![The Menu settings as they come: Right-click menu is on, and Hide properties is off](../../../assets/media/settings-menu-light.png)
![The Menu settings as they come: Right-click menu is on, and Hide properties is off](../../../assets/media/settings-menu-dark.png)

### Open MetaEdit with a right-click

**Right-click menu** puts **Edit Meta** in the menu for notes and links, and [bulk edit](/guides/bulk-edit/) in the menu for folders. It's on from the start.

If you turn it off, you lose bulk edit too, since that's the only way to reach it.

### Tidy up a crowded menu

Some properties are never yours to edit, like `cssclasses` or an ID another plugin added. Turn on **Hide properties**, add them under **Hidden properties**, and they stop taking up space in MetaEdit's menu.

They stay in your notes. Names have to match exactly, including upper and lower case.

If you have a lot of tags in your text and never rename them from the menu, **Hide file tags** clears those out as well. The `tags` property stays.

## Automation

![The Automation settings as they come: Progress Properties and Kanban board helper are both off](../../../assets/media/settings-automation-light.png)
![The Automation settings as they come: Progress Properties and Kanban board helper are both off](../../../assets/media/settings-automation-dark.png)

Both of these work in the background, and both only change properties a note already has. The rest of your vault stays as it is.

### Count tasks for me

**Progress Properties** counts the tasks in a note and writes the totals into its properties a few seconds after you change it.

Under **Tracked task counts**, add a property and choose what it holds: all tasks, completed tasks, or incomplete tasks. The [Progress Properties guide](/guides/progress-properties/) explains what counts as done.

### Follow my Kanban board

With **Kanban board helper** on, moving a card to another lane writes the lane's name into the note the card links to.

Add your board under **Boards** and type the property to update. If your board isn't offered, it's either on the list already or wasn't made with the Kanban plugin. The [Kanban guide](/guides/kanban-helper/) covers the rest.

## Use the same settings in another vault

MetaEdit keeps its settings in `.obsidian/plugins/metaedit/data.json` inside your vault. Copy that file to the same place in the other vault and restart Obsidian. If you sync the `.obsidian` folder, they come along by themselves.
