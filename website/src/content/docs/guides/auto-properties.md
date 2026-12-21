---
title: "Auto Properties: reusable value sets"
description: Define a set of values for a property name once, then pick from it every time you edit or create that property, with single or multi-select.
sidebar:
  label: "Auto Properties"
---

An Auto Property is a list of values you define once for a property name, like `status` or `genres`. From then on, editing or creating that property opens a pick-from-list prompt instead of a text box. You can add new values from the prompt as you go.

## Set one up

Auto Properties are off by default. They live in the "Editing" group of [MetaEdit's settings](/reference/settings/#auto-properties).

![The "Preset values" settings page with two Auto Property cards: status (Single) with the description "Where this book is in your reading." and the values To Read, Reading, Finished, and Abandoned, and genres (Multi) with five values](../../../assets/media/autoprop-settings-light.png)
![The "Preset values" settings page with two Auto Property cards: status (Single) with the description "Where this book is in your reading." and the values To Read, Reading, Finished, and Abandoned, and genres (Multi) with five values](../../../assets/media/autoprop-settings-dark.png)

1. Turn on "Auto properties".
2. Click "Preset values".
3. Click "Add auto property".
4. Type the property key in the name field. It must match exactly, including case: `Status` doesn't match `status`.
5. Choose "Single" or "Multi".
6. Optionally fill in "Description (shown when you pick a value) - optional". It shows in the prompt, so it's a good place for a reminder of what the property means.
7. Click "Add value" and fill in each choice.

Changes save as you make them. Remove a value with its **x** and a whole Auto Property with its trash icon. New properties and values are added at the end, and there's no reordering.

### Paste a list

Paste a list into any value box to add many values at once:

- Text with line breaks is split on lines only, so `Doe, Jane` on its own line stays one value.
- Text without line breaks is split on commas.
- Values are trimmed, blanks are dropped, and duplicates are skipped.

:::caution
A single pasted value with a comma and no line break, like `Doe, Jane` or `1,000`, becomes two values. Put each value on its own line to keep commas.
:::

## Single or Multi

| Type | Prompt | Writes |
| --- | --- | --- |
| "Single" | Pick one value | One value |
| "Multi" | Check several values | A list |

The type you set wins over the "Edit mode" setting: a Single Auto Property stays a single value under "List", and a Multi one is a list under "One value". Only Auto Properties with no type follow Edit mode. Those come from versions before 1.9.0, or from the API when `type` is left out. See [lists and multi-values](/guides/lists-and-multi-values/).

## Pick a value

### Single

![The Single Auto Property prompt for status, with its description "Where this book is in your reading.", the typed value "On Hold", and the rows Use "On Hold" and Save "On Hold" as a choice](../../../assets/media/autoprop-single-select-light.png)
![The Single Auto Property prompt for status, with its description "Where this book is in your reading.", the typed value "On Hold", and the rows Use "On Hold" and Save "On Hold" as a choice](../../../assets/media/autoprop-single-select-dark.png)

The prompt shows the property name, its description, and a field with the placeholder "Pick a value, or type a new one". Typing filters the choices. Use the arrow keys and Enter, or click.

When your text matches no choice, two more rows appear:

- `Use "On Hold"` writes the value once.
- `Save "On Hold" as a choice` adds it to the list, then writes it.

With no choices defined, the prompt says "No choices defined - type a value and press Enter." Escape or clicking outside cancels without writing.

### Multi

![The Multi Auto Property prompt for genres: Sci-fi and Classics checked as current values, Fantasy, Mystery, and Non-fiction unchecked, a newly typed Space opera checked with a "new" badge, the "Also add new values to this property's choice list" checkbox, and a Confirm button](../../../assets/media/autoprop-multi-select-light.png)
![The Multi Auto Property prompt for genres: Sci-fi and Classics checked as current values, Fantasy, Mystery, and Non-fiction unchecked, a newly typed Space opera checked with a "new" badge, the "Also add new values to this property's choice list" checkbox, and a Confirm button](../../../assets/media/autoprop-multi-select-dark.png)

The field's placeholder is "Type a value and press Enter to add it". The list shows the property's current values first, checked and in their current order, then the other choices. Values that aren't in your list have a "new" badge.

- Press Enter in the field to add your text as a checked value.
- Uncheck a value to remove it.
- When a checked value is new, a checkbox appears: "Also add new values to this property's choice list". Check it to save them.
- Click **Confirm** to write the checked values as a list. Confirming with nothing checked writes an empty list.

Closing without **Confirm** writes nothing.

## Where Auto Properties open

An Auto Property opens in four places, when Auto Properties are on and the name matches exactly:

1. **Editing an existing property** from the picker or the property right-click menu. Auto Properties take priority over the native widget, the list editor, and the text prompt. A Multi prompt starts with the current values checked.
2. **"New Dataview field"**, for the value step.
3. **"New YAML property"**. When the key matches, the modal shows `"status" uses an Auto Property – press ⌘/Ctrl+↵ to choose its value.` and opens the prompt when you press `⌘/Ctrl+↵`. See [create properties](/guides/create-properties/).
4. **"Edit last segment" on a nested tag.** An Auto Property named after the parent path, including `#`, supplies the new segment. For `#area/health`, name it `#area`. See [edit tags](/guides/edit-tags/).

Cancelling the prompt writes nothing.

:::tip
Auto Property names that don't start with `#` are suggested when you name a new property, unless the note already has that key.
:::

## What gets written

| Where | Single | Multi |
| --- | --- | --- |
| YAML property | One value | A YAML list |
| Inline field | One value | Values joined with ", " |
| Last segment of a nested tag | The new segment | Only works with one value checked |

```yaml
---
status: Reading
genres:
  - Sci-Fi
  - Classics
---
```

The same Multi result on an inline field is `genres:: Sci-Fi, Classics`.

## Details

- If two Auto Properties share a name, the first one wins.
- When Auto Properties are off, the API's `autoprop()` returns `null`. See the [Auto Properties API](/api/auto-properties/).
- If saving a new choice fails, the value is still written to the note, and you see "MetaEdit could not save the Auto Property choice: {reason}".
- [Bulk edit](/guides/bulk-edit/) ignores Auto Properties and writes the value you type.

## Related

- [Edit properties](/guides/edit-properties/)
- [Create properties](/guides/create-properties/)
- [Settings reference](/reference/settings/#preset-values)
