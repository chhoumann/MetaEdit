---
title: Create new properties
description: Add a typed YAML property with MetaEdit's "New property" modal, which autocompletes keys and adopts known types, or append an inline Dataview field.
sidebar:
  label: "Create properties"
---

The top of the property picker has two create rows. "New YAML property" opens a type-aware modal that writes a typed frontmatter property. "New Dataview field" adds an inline `key:: value` field to the note body.

## New YAML property

Run "MetaEdit: Run", or right-click a note and choose "Edit Meta", then pick "New YAML property". A "New property" modal opens with one row, like Obsidian's own add-property row:

![Creating a property in the "New property" modal: typing rati suggests rating, picking it switches the type pill from Text to Number, and the value 8 goes into the number field](../../../assets/media/fluid-property-create-light.gif)
![Creating a property in the "New property" modal: typing rati suggests rating, picking it switches the type pill from Text to Number, and the value 8 goes into the number field](../../../assets/media/fluid-property-create-dark.gif)

The row has a **type pill**, a **key field** ("Property name"), and a **value area** that holds Obsidian's widget for the current type. It starts as an empty Text value. The footer has **Add**, **Cancel**, and an info icon whose tooltip reads "⌘/Ctrl+↵ to add · ⌘/Ctrl+Y to change type".

### Key autocomplete

As you type a key, MetaEdit suggests property names used anywhere in the vault, plus your [Auto Property](/guides/auto-properties/) names. Keys the note already has are left out, including keys hidden by ["Hide properties"](/reference/settings/#hide-properties).

### The type follows the key

When the key settles (you press Enter or Tab, or click into the value), a key your vault already knows takes its stored type. Type `rating` in a vault where `rating` is a number and the value switches to the Number widget. A new key stays Text.

`tags`, `tag`, and `aliases` always use their Obsidian widget, and the pill is locked with the tooltip "{Label} (fixed for this property)". `cssclasses` uses Obsidian's cssclasses widget when Obsidian provides one, and the List widget otherwise.

### Pick a type yourself

Click the pill or press `⌘/Ctrl+Y` to open the type menu:

![The "New property" modal with the key pages and the type menu open under the Text pill, listing Text (checked), List, Number, Checkbox, Date, and Date & time](../../../assets/media/fluid-create-type-menu-light.png)
![The "New property" modal with the key pages and the type menu open under the Text pill, listing Text (checked), List, Number, Checkbox, Date, and Date & time](../../../assets/media/fluid-create-type-menu-dark.png)

Choose Text, List, Number, Checkbox, Date, or Date & time. A type you pick stays put: the key no longer changes it. Your text carries across where the new type can hold it, so `42` survives a switch to Number and `2026-07-15` survives a switch to Date. Switching back to Text never loses anything.

### The type hint

While the type is Text and you haven't picked one, MetaEdit watches the value. If it looks like another type, a hint appears under the row:

![The "New property" modal with type Text, key finished, value 2026-07-15, and the hint "Looks like a date. Change to Date" under the row](../../../assets/media/fluid-create-inference-hint-light.png)
![The "New property" modal with type Text, key finished, value 2026-07-15, and the hint "Looks like a date. Change to Date" under the row](../../../assets/media/fluid-create-inference-hint-dark.png)

Click "Change to {Type}" to switch and keep your value.

| You typed | Hint |
| --- | --- |
| A valid ISO date and time, like `2026-07-15T09:30` | Date & time |
| A valid ISO date, like `2026-07-15` | Date |
| `true` or `false` | Checkbox |
| A plain decimal number, like `42` or `-0.5` | Number |

The hint never changes the type by itself, and it never suggests List from commas, since text can contain commas. Leading-zero numbers like `007`, scientific notation, `3 apples`, and impossible dates like `2026-99-99` stay Text.

### Keyboard

| Keys | Action |
| --- | --- |
| Enter in the key field | Pick the highlighted suggestion if the list is open; otherwise settle the key and move to the value |
| Tab in the key field | Settle the key as typed and move to the value. Tab never picks a suggestion |
| `⌘/Ctrl+Y` | Open the type menu |
| `⌘/Ctrl+↵` | Add the property |
| Enter in the value | Adds the property in Number, Date, and Date & time. In Text and List, Enter belongs to the widget |
| Escape | Cancel without writing |

### When Add is disabled

**Add** is disabled, with a warning under the key, when:

- The key is reserved (`__proto__`, `constructor`, `prototype`): `"{key}" is a reserved property name and can't be used.`
- The note already has the key: `This note already has a property named "{key}".` Hidden keys count.

If the key appears between opening the modal and pressing **Add**, for example from a sync, nothing is overwritten. MetaEdit checks again inside the write and shows "Frontmatter in file '{filename}' already has property '{key}'. Will not add."

### What gets written

**Add** writes a new top-level key with the chosen type: a List is a YAML list, a Number is a number. An untouched widget writes that type's empty value: empty text for Text, Date, and Date & time, `null` for Number, `false` for Checkbox, and `[]` for List.

The [Edit mode](/guides/lists-and-multi-values/) setting doesn't reshape values created here. Pick List when you want a list.

:::tip[Auto Property keys]
If the key has an active Auto Property, the pill and value area are replaced by the note `"{key}" uses an Auto Property – press ⌘/Ctrl+↵ to choose its value.` Press `⌘/Ctrl+↵` and the [Auto Property prompt](/guides/auto-properties/) opens instead. It writes a single value or a list, depending on the Auto Property's type. Cancelling writes nothing.
:::

## New Dataview field

"New Dataview field" asks for a name ("Enter a property name"), then a value ("Enter a property value"), and adds `name:: value` to the note body.

![The "Enter a property name" prompt with "review" typed into it](../../../assets/media/new-dataview-field-prompt-light.png)
![The "Enter a property name" prompt with "review" typed into it](../../../assets/media/new-dataview-field-prompt-dark.png)

The name prompt suggests the same names as the YAML modal. If the name has an active Auto Property, its prompt supplies the value. Cancelling either prompt writes nothing, and the value is trimmed.

Where the new line goes:

- Right after the last field with the same name, so repeated fields stay together.
- At the end of the body if there's no such field.
- Never inside frontmatter or a code block. Admonition `ad-*` blocks are not code blocks for this purpose.

Each run adds a new field and leaves existing ones alone. To change an existing field, [edit it](/guides/edit-properties/) instead, which updates every field with that name.

## Related pages

- [Edit properties with native widgets](/guides/edit-properties/)
- [Work with lists and multi-value properties](/guides/lists-and-multi-values/)
- [Delete and transform properties](/guides/delete-and-transform/)
- [Property methods](/api/properties/) for creating properties from scripts
