---
title: Delete and move
description: Remove a property from a note, or move it between the top of the note and its text, with the two buttons on each row of the menu.
sidebar:
  label: Delete and transform
---

Every property in MetaEdit's menu has two buttons on the right. The trash can deletes it. The arrows move it between the top of the note and its text, which MetaEdit calls transforming.

![The MetaEdit menu, where each property row ends in a trash can and a pair of arrows](../../../assets/media/property-picker-light.png)
![The MetaEdit menu, where each property row ends in a trash can and a pair of arrows](../../../assets/media/property-picker-dark.png)

Tags don't have these buttons, and neither do [nested properties](/concepts/what-metaedit-can-edit/#nested-properties).

## Delete

Select the trash can. There's no "are you sure?", but `Ctrl/⌘+Z` works in an open note.

- **A property at the top** goes away with everything in it.
- **An inline field on its own line** takes the line with it.
- **An inline field in a sentence** leaves the sentence. Deleting `due` from "Return it soon (due:: 2026-07-15)." gives you "Return it soon."

If a field name appears several times, only the one you picked is deleted.

## Move

Select the arrows. MetaEdit works out the direction from where the property is now.

**From the top into the text.** `rating` leaves the properties, and `rating:: 8` appears at the end of the note. Cut and paste it to where it reads best.

**From the text to the top.** `owner:: Sam` leaves the text and becomes a property.

Either the whole move happens or nothing changes. You won't end up with two copies.

:::caution[Lists turn into text]
Moving a list into the text joins it with commas. Moving it back gives you one line of text, not the list you had. Only `tags` are split up again. To get your list back, [change the type](/guides/edit-properties/#change-the-type) to List and add the values.
:::

## When a move is refused

MetaEdit stops if there's already something with that name on the other side, or if the value has line breaks and can't fit on one line. The message says which. Every reason is listed in [troubleshooting](/help/troubleshooting/#deleting-and-moving).

## When this is handy

You've been writing `status:: active` in your notes for years and want to use Obsidian's properties instead. Move the field to the top in each note, and it gets a type and a proper place to be edited.
Bulk edit can't do this for you, because it [doesn't look inside the text](/cookbook/bulk-cleanups/#fields-in-the-text-need-moving-first).
