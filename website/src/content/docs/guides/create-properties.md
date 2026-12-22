---
title: Create properties
description: Add a property to the top of a note, or a field inside its text, with names suggested from your vault and the right type chosen for you.
---

The two bold rows at the top of MetaEdit's menu add something new. **New YAML property** puts it at the top of the note, and **New Dataview field** writes it into the text.
Not sure which you want? Go with the first, or read about [how they differ](/concepts/metadata-in-obsidian/).

## Add a property at the top

Pick **New YAML property**, type a name, press Tab, type a value, and press `Ctrl/⌘+Enter`.

![Adding a rating: typing rati suggests rating, the type switches from Text to Number, and 8 is typed as the value](../../../assets/media/fluid-property-create-light.gif)
![Adding a rating: typing rati suggests rating, the type switches from Text to Number, and 8 is typed as the value](../../../assets/media/fluid-property-create-dark.gif)

MetaEdit suggests names from your whole vault as you type, which saves you from ending up with both `rating` and `Rating`. Names the note already has are left out.

### It picks the type for you

If your vault already knows the name, the new property gets the same type. `rating` is a number everywhere else, so it's a number here.

A new name starts out as text. When what you type looks like a date, a number, or a yes/no value, MetaEdit offers to switch:

![The New property window with the name finished, the value 2026-07-15, and the hint: Looks like a date. Change to Date](../../../assets/media/fluid-create-inference-hint-light.png)
![The New property window with the name finished, the value 2026-07-15, and the hint: Looks like a date. Change to Date](../../../assets/media/fluid-create-inference-hint-dark.png)

It only ever suggests. Numbers with leading zeros, like `007`, stay text unless you say otherwise.

### Or pick it yourself

Select the type button, or press `Ctrl/⌘+Y`. If you want a list, this is where you say so, because MetaEdit won't guess that from a comma.

![The New property window with the type menu open: Text, List, Number, Checkbox, Date, and Date & time](../../../assets/media/fluid-create-type-menu-light.png)
![The New property window with the type menu open: Text, List, Number, Checkbox, Date, and Date & time](../../../assets/media/fluid-create-type-menu-dark.png)

### Work from the keyboard

| Press | To |
| --- | --- |
| Enter, in the name | Choose the highlighted suggestion, or move on to the value |
| Tab, in the name | Keep what you typed and move on to the value |
| `Ctrl/⌘+Y` | Change the type |
| `Ctrl/⌘+Enter` | Add the property |
| Escape | Close without adding anything |

If the name belongs to an [Auto Property](/guides/auto-properties/), `Ctrl/⌘+Enter` opens your list of values instead.

### When you can't select Add

The note already has a property with that name. That includes properties you've [hidden from the menu](/reference/settings/#tidy-up-a-crowded-menu), so check there if you can't see it. To change the one that's there, pick it from the menu.

A few names, such as `constructor`, are off limits because they clash with JavaScript. You'll see a message if you hit one.

## Add a field in the text

Pick **New Dataview field**, type a name, press Enter, and type the value.

![A window titled Enter a property name, with review typed in](../../../assets/media/new-dataview-field-prompt-light.png)
![A window titled Enter a property name, with review typed in](../../../assets/media/new-dataview-field-prompt-dark.png)

MetaEdit adds a line like `review:: Worth a second read` at the end of the note. If the note already has a field with that name, the new line goes right after it, so a log stays together. Move the line wherever it reads best.

This always adds another field. To change one that's there, pick it from the menu instead.
