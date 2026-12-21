---
title: Work with lists and multi-value properties
description: How MetaEdit edits YAML lists with Obsidian's chip widget, keeps frontmatter tags tidy, and uses the Edit mode setting to treat other values as lists.
sidebar:
  label: "Lists and multi-values"
---

MetaEdit handles list values in three ways. YAML lists open Obsidian's list widget. Frontmatter tags open Obsidian's tags widget. Inline fields and nested values can use MetaEdit's list editor when the "Edit mode" setting says so.

## YAML lists use the list widget

A top-level frontmatter list opens the "Edit {key}" modal with Obsidian's chip editor, the same one the Properties view uses:

![The "Edit genres" modal with the List type pill and Obsidian's list widget showing the chips Sci-fi and Classics, with Save and Cancel buttons](../../../assets/media/native-list-widget-light.png)
![The "Edit genres" modal with the List type pill and Obsidian's list widget showing the chips Sci-fi and Classics, with Save and Cancel buttons](../../../assets/media/native-list-widget-dark.png)

Add, remove, and edit chips, then select **Save**. The value is saved as a YAML list. Each element is its own chip, so values containing commas or `[[wikilinks]]` are never split. **Cancel**, or saving without changes, writes nothing.

An [Auto Property](/guides/auto-properties/) on the key still takes priority over the widget. Edit mode has no effect here. Lists of objects or nested lists are parent containers, which MetaEdit doesn't edit as one value; see [what MetaEdit can edit](/concepts/what-metaedit-can-edit/).

## Frontmatter tags use the tags widget

A `tags` or `tag` key opens Obsidian's tags widget, with pill chips and tag autocomplete, inside the same "Edit {key}" modal.

Outside that widget, MetaEdit cleans up every write to `tags` or `tag`. That covers the [API](/api/properties/), [Auto Properties](/guides/auto-properties/), creating the key through an Auto Property, and [transforms](/guides/delete-and-transform/):

- Any shape, a list, a single value, or a comma- or space-separated string, is split into separate tags.
- A leading `#` is removed. Obsidian stores frontmatter tags without it.
- The result is saved as a YAML list.
- Removing the last tag removes the key instead of leaving `tags:` or `tags: []`.

Body `#tags` are separate; see [edit tags](/guides/edit-tags/).

## Edit mode and the list editor

Inline fields and nested YAML values are single values by default and open a text prompt. The "Edit mode" setting lets you treat them as lists, so picking one opens MetaEdit's list editor instead.

### The Edit mode setting

"Edit mode" is in the "Editing" group of MetaEdit's settings:

| Option | Meaning |
| --- | --- |
| "One value" | Every value is one value (default) |
| "List" | Every value is a list |
| "List for chosen properties" | Only the properties you list are lists |

With "List for chosen properties" selected, a "List properties" row appears. Open it and use **+** ("Add property") to add names. The **x** on a row removes it.

![The Editing settings group with Edit mode set to "List for chosen properties", the List properties row showing 2, Auto properties turned on, and the Preset values row](../../../assets/media/edit-mode-some-multi-light.png)
![The Editing settings group with Edit mode set to "List for chosen properties", the List properties row showing 2, Auto properties turned on, and the Preset values row](../../../assets/media/edit-mode-some-multi-dark.png)

Names match exactly and case-sensitively: `genres` doesn't match `Genres`. The list is kept when you switch to another mode. See the [settings reference](/reference/settings/#edit-mode).

### Using the list editor

The list editor offers choices based on the current value:

| Current value | Choices |
| --- | --- |
| Empty | "Add new value" |
| One value | The value, "Add to end", "Add to beginning" |
| Several values | "Add to end", each value, "Add to beginning" |

An add choice opens "Enter a new value". Picking a value opens "Change {value} to", filled in with that value. Cancelling, or submitting an empty value, changes nothing.

The result is saved as a comma-joined string, like `genres:: sci-fi, classics`.

### What else Edit mode controls

Edit mode also shapes new YAML values on a few paths. Under "List", or "List for chosen properties" with the key listed, a single value is stored as a one-item list when it comes from:

- ["Transform to YAML ⇄ Dataview"](/guides/delete-and-transform/), inline to YAML.
- The API's [`createYamlProperty`](/api/properties/#createyamlproperty).
- [Bulk edit](/guides/bulk-edit/) adds and overwrites.
- An Auto Property prompt when you create a key, unless the Auto Property is set to "Single".

Auto Properties with no "Single" or "Multi" type use Edit mode to decide whether their prompt allows several values.

:::note[Where Edit mode doesn't apply]
Edit mode doesn't affect YAML properties you edit or create with Obsidian's widgets. In the ["New property" modal](/guides/create-properties/), pick List when you want a list. YAML lists and frontmatter tags are lists whatever the mode.
:::

## What MetaEdit guarantees

- **Untouched elements stay as they are.** A YAML list is edited from its original array, so every element you don't change keeps its type, order, and spelling. Numbers stay numbers and `null` stays `null`.
- **Only the element you edit becomes a string.**
- **Commas inside `[[wikilinks]]` never split a value.**
- **Lists stay lists, strings stay strings.** Only values that started as YAML lists are saved as YAML lists. An inline field or a YAML text value edited through the list editor is saved as a comma-joined string.

## Related pages

- [Edit properties with native widgets](/guides/edit-properties/)
- [Create new properties](/guides/create-properties/), including List-typed properties
- [Edit tags](/guides/edit-tags/)
- [Settings reference](/reference/settings/)
