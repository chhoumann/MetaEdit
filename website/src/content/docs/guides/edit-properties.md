---
title: Edit properties with native widgets
description: Edit a property from MetaEdit's picker with Obsidian's own widgets (date pickers, number fields, checkboxes, list chips), change its type, and know which editor opens when.
sidebar:
  label: "Edit properties"
---

Pick a property in MetaEdit's property picker and the matching editor opens. Most YAML properties get the same widget Obsidian's Properties view uses: a date picker for dates, a checkbox for booleans, chips for lists.

## Open the editor

- Run "MetaEdit: Run" on an open note, or right-click a note or link and choose "Edit Meta", then pick a property.
- On Obsidian 1.16 and newer, right-click a property in the Properties view and choose "Edit Meta" to skip the picker.

See [commands and menus](/reference/commands-and-menus/) for every entry point.

## Which editor opens

MetaEdit checks these in order, and the first match wins:

| | You picked | What opens |
| --- | --- | --- |
| 1 | A body `#tag` | The tag actions. See [edit tags](/guides/edit-tags/) |
| 2 | A key with an active [Auto Property](/guides/auto-properties/) | The Auto Property value prompt |
| 3 | Any other top-level YAML property | The "Edit {key}" modal with Obsidian's widget (this page) |
| 4 | An inline field or nested YAML value that [Edit mode](/guides/lists-and-multi-values/) treats as a list | The list editor. See [work with lists](/guides/lists-and-multi-values/) |
| 5 | Any other inline field or nested YAML value | A text prompt, "Enter a new value for {key}" |

Auto Property names match exactly and case-sensitively, and only while Auto Properties are turned on in settings.

:::note
YAML lists and the `tags` key are top-level YAML properties, so they take route 3 and open Obsidian's list and tags widgets. Edit mode doesn't affect them.
:::

## The native editor

Picking an eligible YAML property opens a modal titled "Edit {key}". For `started` it reads "Edit started":

![The "Edit started" modal with the Date type pill and Obsidian's date field showing 06/14/2026, with Save and Cancel buttons](../../../assets/media/native-date-widget-light.png)
![The "Edit started" modal with the Date type pill and Obsidian's date field showing 06/14/2026, with Save and Cancel buttons](../../../assets/media/native-date-widget-dark.png)

A list gets chips:

![The "Edit genres" modal with the List type pill and Obsidian's list widget showing the chips Sci-fi and Classics, with Save and Cancel buttons](../../../assets/media/native-list-widget-light.png)
![The "Edit genres" modal with the List type pill and Obsidian's list widget showing the chips Sci-fi and Classics, with Save and Cancel buttons](../../../assets/media/native-list-widget-dark.png)

MetaEdit picks the widget the way Obsidian does. A type you set in the Properties view wins. Next come Obsidian's stored property info and its expected type for the key. Last is the value's shape: a list opens List, a boolean opens Checkbox, a number opens Number, and an ISO date opens Date or Date & time. `tags` and `tag` open Obsidian's tags widget, and `aliases` opens the aliases widget.

**Save** writes the value with its real type: a date stays a date and a number stays a number. **Cancel**, or closing the modal, writes nothing. If you don't touch the widget or the type, **Save** writes nothing either.

## Change a property's type

The pill on the left shows the property's type. Click it, or press <kbd>Cmd/Ctrl</kbd>+<kbd>Y</kbd>, to pick another one. The choices match Obsidian's own "Property type" menu: Text, List, Number, Checkbox, Date, and Date & time.

![The "Edit status" modal with the type menu open under the Text pill: Text checked, then List, Number, Checkbox, Date, Date & time](../../../assets/media/native-edit-type-menu-light.png)
![The "Edit status" modal with the type menu open under the Text pill: Text checked, then List, Number, Checkbox, Date, Date & time](../../../assets/media/native-edit-type-menu-dark.png)

Switching type swaps the widget and carries the value across when the new type can hold it. A Text `2026-08-03` opens in the date picker filled in, a list folds into one comma-separated text value, and a value the new type can't hold starts empty. Nothing is written until **Save**.

Saving after a switch does two things:

1. Writes the value in the new shape. Switching `status: alpha` to List saves `status: [alpha]`.
2. Sets the type in Obsidian's vault-wide property types, so every note with that key uses the new widget.

The type is only set after the value is written. If your Obsidian version doesn't let MetaEdit set it, you'll see "MetaEdit updated '{key}', but could not change its property type in this Obsidian version." The value is still saved.

`tags`, `tag`, `aliases`, and `cssclasses` have types Obsidian fixes, so their pill is locked.

:::tip[Links in aliases]
In **Edit aliases**, type `[[` and part of a note name inside a chip to get link suggestions. Enter fills in the link, and a second Enter adds it as an alias. It's saved as a link, such as `"[[Reading list]]"`.
:::

## What isn't eligible

The native editor covers top-level YAML properties only:

- **Nested values** like `parent.child` or `items[0].name` use the text prompt.
- **Parent containers**, an object or a list holding objects or lists, don't appear in the picker. If one is targeted anyway, MetaEdit shows "Nested YAML parent '{key}' cannot be edited as a text value."
- **Inline fields** live in the body, so they use the text prompt or the list editor, depending on Edit mode.

See [what MetaEdit can edit](/concepts/what-metaedit-can-edit/).

## Safety checks

- **Stale value.** Inside the write, MetaEdit checks that the property still holds the value the modal opened with. If the note changed under you, the write is refused with "MetaEdit could not update '{key}': current value changed before update." Reopen the picker and try again.
- **No value reported.** If you typed into the widget but it never reported a value, **Save** refuses with "MetaEdit did not receive a value from Obsidian's native editor for '{key}'. Nothing was written." The modal stays open.
- **Render failure.** If the widget fails to render, the modal says "MetaEdit could not render Obsidian's native editor for '{key}'." and disables **Save**.

:::caution[Plain-text fallback]
If Obsidian's widget isn't available, the modal falls back to a plain text field with a note such as "Obsidian native property widgets are not available." You can still save, but values saved this way are stored as text. On Obsidian 1.13.4 and newer this should be rare.
:::

## The text prompt

Inline fields under the default Edit mode, and nested YAML values, open "Enter a new value for {key}", filled in with the current value. For YAML keys, the prompt suggests values already used for that key elsewhere in the vault, most-used first. Obsidian doesn't index inline field values, so inline fields get no suggestions.

Submitting an empty value or pressing Escape changes nothing.

:::note
Editing an inline field rewrites the value of every field with that name in the note. Keys, surrounding text, and `[...]` or `(...)` wrappers stay as they were.
:::

## Related pages

- [Create new properties](/guides/create-properties/)
- [Work with lists and multi-value properties](/guides/lists-and-multi-values/)
- [Auto Properties](/guides/auto-properties/), which take priority over every other editor
- [Delete and transform properties](/guides/delete-and-transform/)
