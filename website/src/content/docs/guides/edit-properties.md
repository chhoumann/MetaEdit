---
title: Edit properties
description: Change any property from MetaEdit's menu with the field that fits it, and switch a property's type when it's wrong.
---

Open the menu, pick a property, change it, save.
Each property opens in the same field Obsidian uses at the top of your notes, so a date gives you a calendar and a list gives you chips.

![The Edit started window, with a date field showing 06/14/2026 and the buttons Save and Cancel](../../../assets/media/native-date-widget-light.png)
![The Edit started window, with a date field showing 06/14/2026 and the buttons Save and Cancel](../../../assets/media/native-date-widget-dark.png)

1. Run **MetaEdit: Run** on an open note, or right-click a note and choose **Edit Meta**.
2. Pick the property.
3. Change the value and select **Save**.

**Cancel** leaves the note as it was, and so does saving without changing anything.

:::tip[Go straight to one property]
On Obsidian 1.16 and newer, right-click a property at the top of a note and choose **Edit Meta**. You skip the menu.
:::

## What you'll see for each kind of property

| You pick | You get |
| --- | --- |
| A date, number, checkbox, or text | The matching Obsidian field |
| A list, such as `genres` | Chips you can add and remove. See [lists](/guides/lists-and-multi-values/) |
| A property with an [Auto Property](/guides/auto-properties/) | Your own list of values to pick from |
| An inline field, such as `due:: 2026-07-15` | A box with the current value to type over |
| A tag in the text | A box to [rename it](/guides/edit-tags/) |

![The Edit genres window, with the chips Sci-fi and Classics](../../../assets/media/native-list-widget-light.png)
![The Edit genres window, with the chips Sci-fi and Classics](../../../assets/media/native-list-widget-dark.png)

## Change the type

Sometimes a rating was saved as text, or a single author should have been a list. Select the button on the left of the value, or press `Ctrl/⌘+Y`, and choose another type.

![The Edit status window with the type menu open: Text, List, Number, Checkbox, Date, and Date & time](../../../assets/media/native-edit-type-menu-light.png)
![The Edit status window with the type menu open: Text, List, Number, Checkbox, Date, and Date & time](../../../assets/media/native-edit-type-menu-dark.png)

Your value comes along if the new type can hold it. Text that reads `2026-08-03` becomes that date, and a list turned into text is joined with commas. Otherwise the field starts out empty. Nothing changes in the note until you save.

:::caution[This applies to your whole vault]
Obsidian keeps one type per property name. Switch `status` to a list here, and every note with a `status` shows it as a list from then on.
:::

Obsidian decides the types of `tags`, `aliases`, and `cssclasses`, so you can't switch those.

## Edit an inline field

Inline fields open in a plain text box with the current value filled in. Type the new one and press Enter. The name, the brackets, and the sentence around the field stay the same.

If a note has several fields with the same name, they all get the new value.

## Link an alias to another note

When you edit `aliases`, type `[[` to get note suggestions. Press Enter to choose a note, and Enter again to add it. The alias is saved as a link.

## If a save is refused

Say your phone syncs a change to the note while you have the window open. MetaEdit notices that the value is no longer the one you were looking at, and asks you to try again instead of writing over it. Open the menu again, and you'll see the new value.

Every message MetaEdit can show is explained in [troubleshooting](/help/troubleshooting/#editing-a-property).
