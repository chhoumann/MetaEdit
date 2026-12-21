---
title: Troubleshooting
description: Fixes for common MetaEdit problems, like a missing menu item, a command that does nothing, automators that never run, refused transforms, and bulk edit failures.
---

Find your problem below. The exact text of every notice is in the [notices reference](/reference/notices/). If nothing here fits, [file an issue](#file-a-good-issue).

## "MetaEdit: Run" does nothing

**Cause:** the active file isn't a vault Markdown note. A PDF, canvas, or image is focused, or nothing is open. The command doesn't show a notice in this case.

**Fix:** click into a Markdown note and run it again. To edit a note without opening it, right-click it in the file explorer and choose "Edit Meta".

## "Edit Meta" is missing from the right-click menu

**Cause:** one of these:

- "Right-click menu" is off. It controls every MetaEdit right-click item.
- The file isn't a Markdown note in your vault.
- You right-clicked somewhere MetaEdit doesn't add to. It adds to the file explorer, internal links in notes, Calendar plugin days, and, on Obsidian 1.16 and newer, properties in the Properties view.

**Fix:** turn on "Right-click menu" in the "Menu" group of MetaEdit's settings. It applies right away. See the [settings reference](/reference/settings/#right-click-menu).

## A property is missing from the picker

**Cause:**

- "Hide properties" is on and the property is in "Hidden properties". Names match exactly, including case.
- "Hide file tags" is on, which hides body `#tag` rows. A frontmatter `tags` property still shows.
- The value is an object or a list of objects. Those never get a row; their nested values do.
- The field is inside an ordinary code block, which MetaEdit treats as an example.

**Fix:** open "Hidden properties" in the "Menu" group of MetaEdit's settings and remove the name, or turn "Hide properties" off.

![The Menu settings group with Right-click menu and Hide properties turned on, the Hide file tags toggle, and the Hidden properties row showing 1](../../../assets/media/edit-meta-menu-panel-light.png)
![The Menu settings group with Right-click menu and Hide properties turned on, the Hide file tags toggle, and the Hidden properties row showing 1](../../../assets/media/edit-meta-menu-panel-dark.png)

See [what MetaEdit can edit](/concepts/what-metaedit-can-edit/).

## Progress Properties or the Kanban helper never run

Check these:

1. **The setting is on.** "Progress properties" and "Kanban board helper" are off by default, in the "Automation" group.
2. **The note has YAML frontmatter.** Notes without it are skipped, even if the counts are inline fields.
3. **The property exists in the note.** Neither feature creates properties. Add `Total: 0`, or your property, first.
4. **It isn't an Excalidraw note.** Notes with a frontmatter key containing "excalidraw" are skipped.
5. **You waited about 5 seconds.** The queue runs 5 seconds after a note changes.
6. **The content changed.** Saving the same content again does nothing.

See [Progress Properties](/guides/progress-properties/#how-and-when-updates-run) and the [Kanban board helper](/guides/kanban-helper/).

## The Kanban helper updates the wrong note, or nothing

- **Only the card's first link counts.** A card is a top-level line like `- [ ] [[Note]] ...`. Later links on the line and indented items are ignored.
- **A card above the first heading has no lane** and is skipped.
- **Ambiguous links are skipped.** If several notes share the linked name and Obsidian can't resolve it, the card is skipped.
- **A renamed board loses its settings row.** Boards are matched by file name. The row shows "Board not found."; remove it and add the board again.
- **The linked note needs the property.** Otherwise you see `MetaEdit: (WARNING) '{property}' not found in "{note}" (Kanban board '{board}').`

See the [Kanban board helper guide](/guides/kanban-helper/).

## "current value changed before update."

The full notice is `MetaEdit could not update '{key}': current value changed before update.`

**Cause:** the note changed while the editor was open, from sync, another plugin, or your own typing. MetaEdit won't overwrite a change it didn't see.

**Fix:** reopen the picker, which reads the current value, and edit again. See [write safety](/concepts/write-safety/#stale-edits-are-refused).

## A transform was refused

The notice is `MetaEdit could not transform '{key}': {reason}`. The note is unchanged; MetaEdit never leaves half a transform behind.

**Fix:** the reason says what's in the way. Usually the destination already has a property with that name, or the value has line breaks and can't be an inline field. The [notices reference](/reference/notices/#delete-and-transform) lists every reason and what to do.

## Numbers or checkboxes saved as text

**Cause:** one of these:

- The editor fell back to a plain text field, with a note like "Obsidian native property widgets are not available." Values saved this way are text.
- The counts came from Progress Properties before 1.12.1, which wrote YAML counts as text. Newer versions write numbers on the next update.
- The property was moved from an inline field to YAML. Inline values are text, so they stay text.

**Fix:** edit the property again with its widget, or set its type in the Properties view. See [edit properties](/guides/edit-properties/#change-a-propertys-type).

## Bulk edit reported failures

**Cause:** some notes couldn't be written, most often because of malformed frontmatter. The other notes were still processed, and the summary ends with "(see console for failed notes)".

**Fix:** open the [developer console](#open-the-developer-console). Look for `MetaEdit bulk: failed to update {n} note(s) for "{key}":` with each path and error. Fix those notes and run the same bulk edit again. Notes that already have the value are reported as unchanged or skipped, not rewritten.

## "Hide properties" turned itself on after an update

**Cause:** a one-time settings migration. Old versions hid the listed properties even with the toggle off. Newer versions respect the toggle, so on upgrade MetaEdit turns it on once for anyone who had a list, keeping the picker the same.

**Fix:** turn it off if you don't want it. It won't turn itself back on. See the [settings reference](/reference/settings/#hide-properties).

## Open the developer console

- **Windows and Linux:** press `Ctrl+Shift+I` and open the Console tab.
- **macOS:** press `Cmd+Option+I` and open the Console tab.
- **Android:** connect with USB debugging and open `chrome://inspect` in desktop Chrome.
- **iOS:** there's no console.

MetaEdit's `(LOG)` messages only show when the console's level filter includes Verbose.

## File a good issue

Open an issue on [GitHub](https://github.com/chhoumann/MetaEdit/issues) with:

- Your Obsidian version (Settings, "About") and platform.
- Your MetaEdit version (Settings, "Community plugins").
- Steps to reproduce, including how you started MetaEdit ("MetaEdit: Run", "Edit Meta", a bulk item, the API, or the CLI) and the relevant note content.
- The exact text of any notice, and anything in the developer console.
- The relevant settings: "Edit mode", "Auto properties", "Hide properties", and the automation toggles.
