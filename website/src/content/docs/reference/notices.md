---
title: Notices and error messages
description: Every notice MetaEdit can show, word for word, with when it appears and what to do.
sidebar:
  label: "Notices"
---

Every notice MetaEdit can show, with placeholders in `{braces}`. Use find-in-page to look up the one you saw. For problems without a notice, see [troubleshooting](/help/troubleshooting/).

:::note[The (WARNING) and (ERROR) prefixes]
Notices from the automators start with `MetaEdit: (WARNING)` or `MetaEdit: (ERROR)`. A warning means MetaEdit skipped something it couldn't do, and no data was lost. Versions before 1.11.0 labeled warnings `(ERROR)` too.
:::

## Editing properties

See [edit properties](/guides/edit-properties/).

| Notice | When | What to do |
| --- | --- | --- |
| `MetaEdit could not update '{key}': current value changed before update.` | The property changed between opening the editor and saving, from sync, another plugin, or your own typing. | Reopen the picker and edit again. |
| `MetaEdit could not update '{key}': Obsidian's native {type} editor returned an unsupported value shape; expected {shape}.` | The widget returned a value MetaEdit couldn't use. Nothing was written. | Enter the value again. If it keeps happening for one type, report it. |
| `MetaEdit could not update '{key}': {reason}` | Any other failed edit, such as an invalid tag or a reserved key. | Fix what `{reason}` names and retry. |
| `MetaEdit did not receive a value from Obsidian's native editor for '{key}'. Nothing was written.` | You typed into the widget but it never reported a value. The modal stays open. | Click into the field, enter the value again, and save. |
| `MetaEdit could not render Obsidian's native editor for '{key}': {reason}` | The widget failed to render. The modal disables Save. | Close the modal and retry. If it keeps happening, check for plugins that change the Properties view. |
| `MetaEdit updated '{key}', but could not change its property type in this Obsidian version.` | You changed a property's type. The value was saved, but Obsidian didn't accept the new vault-wide type. | Set the type in Obsidian's Properties view. |
| `MetaEdit could not edit '{key}': {reason}` | "Edit Meta" from the property right-click menu failed. | Retry from the picker. |
| `Nested YAML parent '{key}' cannot be edited as a text value.` | An edit targeted an object or a list of objects. The picker hides these rows, so you shouldn't normally see this. | Edit the nested values, or use the [YAML path API](/api/yaml-paths/). |
| `Frontmatter in file '{file}' already has property '{key}'. Will not add.` | You tried to create a key the note already has, for example because it was added after the create modal opened. | Edit the existing property. |

## Creating properties

See [create properties](/guides/create-properties/).

| Notice | When | What to do |
| --- | --- | --- |
| `MetaEdit could not add '{key}': {reason}` | Writing the new property failed. Nothing was added. | Fix what `{reason}` names and retry. |
| `MetaEdit could not create '{key}': {reason}` | The value didn't fit the chosen type. | Correct the value and press Add again. |
| `MetaEdit could not render an editor for '{key}'. Nothing was written.` | The modal was submitted before its widget had rendered. | Reopen the modal and retry. |

The "New property" modal also shows two warnings under the key field, not as pop-ups. **Add** is disabled while either shows:

- `"{key}" is a reserved property name and can't be used.`
- `This note already has a property named "{key}".` This includes keys hidden by ["Hide properties"](/reference/settings/#hide-properties).

## Delete and transform

See [delete and transform](/guides/delete-and-transform/).

| Notice | When | What to do |
| --- | --- | --- |
| `The inline field changed. Reopen Edit Meta and try again.` | You deleted an inline field, but the note changed since the picker opened. Nothing was removed. | Reopen the picker and delete again. |
| `MetaEdit could not delete '{key}': {reason}` | Deleting failed, for example `The YAML property changed. Reopen Edit Meta and try again.` Nothing was removed. | Reopen the picker and retry. |
| `Nested YAML property '{key}' cannot be deleted by MetaEdit yet.` | A delete targeted a nested row. The picker has no delete button on those, so you shouldn't normally see this. | Remove it in the Properties view or in source mode. |
| `MetaEdit could not transform '{key}': {reason}` | The transform was refused, and the note is unchanged. `{reason}` is one of the messages below. | See the table below. |

| Transform `{reason}` | What to do |
| --- | --- |
| `A YAML property with this name already exists.` | Delete or rename one of the two first. |
| `An inline field with this name already exists.` | Delete or rename one of the two first. |
| `This property cannot be represented as an inline field.` | The value has line breaks or wouldn't read back the same. Keep it in YAML. |
| `Use --- on its own line for both YAML delimiters first.` | The frontmatter is closed with `...`. Change it to `---`. |
| `The inline field changed. Reopen Edit Meta and try again.` | Reopen the picker and retry. |
| `The YAML property changed. Reopen Edit Meta and try again.` | Reopen the picker and retry. |
| `Only top-level values can be transformed.` | Nested rows can't be transformed. |
| `"{key}" is a reserved property name and cannot be written to frontmatter.` | Rename the field before moving it to YAML. |

## Tags

See [edit tags](/guides/edit-tags/).

| Notice | When | What to do |
| --- | --- | --- |
| `'{input}' is not a valid tag name. Tags cannot contain spaces or commas.` | The new tag isn't a valid Obsidian tag. A tag is `#` followed by letters, digits, `_`, `-`, and `/`, with at least one character that isn't a digit or `/`. | Enter a valid tag name. |
| `MetaEdit could not update '{tag}': could not locate the tag '{tag}' to edit - the note may have changed since it was opened. Reopen and try again.` | The tag moved or disappeared while the picker was open. Nothing was written. | Reopen the picker and edit again. |

## Bulk edit

See [bulk edit](/guides/bulk-edit/).

| Notice | When | What to do |
| --- | --- | --- |
| `MetaEdit: no markdown notes to edit here.` | The folder or selection had no Markdown notes. | Right-click a folder or selection that has `.md` notes. |
| `MetaEdit: "{key}" is a reserved property name and can't be used.` | You entered `__proto__`, `constructor`, or `prototype` as the property. | Use a different name. |
| `MetaEdit bulk "{key}": {detail} across {N} notes.` | The summary after every bulk edit, shown for 10 seconds. `{detail}` lists the outcomes in this order: added, merged, overwritten, skipped, unchanged, failed. It reads `no changes` when nothing changed, and ends with `(see console for failed notes)` when a note failed. | If notes failed, open the developer console for the errors. |

## Auto Properties

See [Auto Properties](/guides/auto-properties/).

| Notice | When | What to do |
| --- | --- | --- |
| `MetaEdit could not save the Auto Property choice: {reason}` | A new value typed in the prompt couldn't be saved to the list. The value was still written to the note. | Add it on the ["Preset values"](/reference/settings/#preset-values) page. |
| `MetaEdit could not save the Auto Properties setting: {reason}` | A change on the "Preset values" page couldn't be saved and was undone. | Retry. If it keeps failing, check for disk or sync problems. |

## Settings

See the [settings reference](/reference/settings/).

| Notice | When | What to do |
| --- | --- | --- |
| `MetaEdit could not save the setting: {reason}` | A settings change couldn't be written to `data.json` and was undone. | Retry. If it keeps failing, check for disk or sync problems. |
| `MetaEdit found no other Kanban boards in this vault.` | You clicked "Add board", but every note with a `kanban-plugin` key is already added, or there are none. | Make the board with the Kanban plugin, or check its frontmatter has `kanban-plugin`. |

## Progress Properties and Kanban board helper

See [Progress Properties](/guides/progress-properties/) and the [Kanban board helper](/guides/kanban-helper/).

| Notice | When | What to do |
| --- | --- | --- |
| `MetaEdit: (WARNING) '{property}' not found in "{note}" (Kanban board '{board}').` | A card moved, but its note doesn't have the board's property. | Add the property to the note, then move the card again. |
| `MetaEdit: (ERROR) {automator} could not update '{path}': {reason}` | An automator failed on one note. `{automator}` is `ProgressProperties` or `KanbanHelper`. Other notes were still processed. | Check that the note's frontmatter is valid, then change the note again. |
| `MetaEdit: (ERROR) {message}` | Writing task counts failed. | Check that the note's frontmatter is valid, then change the note again. |

## Reserved property names

`__proto__`, `constructor`, and `prototype` can't be written as frontmatter keys. The write rejects them with:

```text
"{key}" is a reserved property name and cannot be written to frontmatter.
```

In the app this appears inside another notice, such as `MetaEdit could not update '{key}': ...`. [API](/api/properties/) callers get it as a thrown error. Matching is exact and case-sensitive, so `Constructor` is an ordinary key.

## Console-only messages

These never show a pop-up. Open the developer console with Ctrl+Shift+I, or ⌘+Option+I on macOS. Messages prefixed `MetaEdit: (LOG)` only show at the console's Verbose level.

| Message | Meaning |
| --- | --- |
| `MetaEdit: (LOG) MetaEdit: no active markdown file.` | "MetaEdit: Run" ran without an active Markdown note. |
| `MetaEdit bulk: failed to update {n} note(s) for "{key}":` | Follows a bulk summary that reported failures, with each path and error. |
| `MetaEdit: (LOG) {link} is not updatable for the KanbanHelper.` | A card's link didn't lead to a Markdown note and was skipped. |
| `MetaEdit: (LOG) KanbanHelper could not update '{link}': {reason}` | One card failed. The rest of the board was still processed. |
| `MetaEdit: (LOG) MetaEdit skipped tag '{key}': '{value}' is not a valid tag.` | A batch update skipped an invalid tag instead of writing it. |
| `MetaEdit: (LOG) MetaEdit skipped tag '{key}': its position no longer matches the note.` | A batch update skipped a tag that had moved. |
| `MetaEdit metadata change callback failed.` | An [`onMetadataChange`](/api/events/) callback threw. |
| `MetaEdit: failed to save new auto property choice` | Logged with the "could not save the Auto Property choice" notice. |
| `MetaEdit could not save Auto Properties settings.` | Logged with the "could not save the Auto Properties setting" notice. |

## Related pages

- [Troubleshooting](/help/troubleshooting/)
- [Write safety](/concepts/write-safety/)
- [Commands and menus](/reference/commands-and-menus/)
