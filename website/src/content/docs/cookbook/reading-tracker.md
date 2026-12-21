---
title: Build a reading tracker
description: Set up typed book-note properties, two Auto Properties for status and genres, and a Dataview bookshelf that stays current.
sidebar:
  order: 1
---

Track your reading with a few typed properties, two [Auto Properties](/guides/auto-properties/) for the values you set most, and a Dataview table that turns a folder into a bookshelf. Once it's set up, logging a book takes a few keystrokes.

## What you need

- MetaEdit on Obsidian 1.13.4 or newer.
- [Dataview](https://github.com/blacksmithgu/obsidian-dataview) for the bookshelf at the end. Everything else works without it.
- A folder for book notes. This recipe uses `Library/`.

## Step 1: decide the properties

| Property | Type | Example | Edited with |
| --- | --- | --- | --- |
| `author` | Text | `Frank Herbert` | Text widget |
| `status` | Text | `Reading` | `status` Auto Property (Single) |
| `started` | Date | `2026-06-14` | Date picker |
| `genres` | List | `Sci-fi, Classics` | `genres` Auto Property (Multi) |
| `rating` | Number | `8` | Number widget |
| `tags` | List | `book` | Tags widget |

Obsidian stores property types for the whole vault. Once `rating` is a Number anywhere, MetaEdit's create modal uses Number for every new `rating`. See [create properties](/guides/create-properties/#the-type-follows-the-key).

## Step 2: add two Auto Properties

1. Open Settings, then MetaEdit.
2. Turn on "Auto properties".
3. Click "Preset values".
4. Click "Add auto property". Name it `status`, keep it "Single", set the description to `Where this book is in your reading.`, and use "Add value" to add `To Read`, `Reading`, `Finished`, and `Abandoned`.
5. Click "Add auto property" again. Name it `genres`, choose "Multi", and add your genres.

![The "Preset values" settings page with a Single "status" property (values To Read, Reading, Finished, Abandoned and a description) and a Multi "genres" property](../../../assets/media/autoprop-settings.png)

:::tip[Paste the whole list]
Paste a list of genres, one per line or separated by commas, into one value box. MetaEdit splits it into separate values and skips duplicates.
:::

:::caution[Names match exactly]
An Auto Property named `Status` never opens for a property named `status`. Use the same case everywhere.
:::

## Step 3: create a book note

1. Create `Library/Dune.md` and open it.
2. Run "MetaEdit: Run".
3. Pick "New YAML property".
4. Type `rating`, press Tab, type `8`, and press `⌘/Ctrl+↵`. If your vault knows `rating` as a Number, the widget is already Number. If not, click the "Change to Number" hint first.

![Creating a "rating" property in the New property modal: the key autocompletes and the value widget switches to Number automatically](../../../assets/media/fluid-property-create.gif)

5. Do the same for `author` (Text) and `started` (Date).
6. For `status`, type the key and press Tab. The modal shows `"status" uses an Auto Property – press ⌘/Ctrl+↵ to choose its value.` Press `⌘/Ctrl+↵` and pick from your four values. Do the same for `genres`.

The frontmatter ends up like this:

```yaml
---
rating: 8
author: Frank Herbert
started: 2026-06-14
status: Reading
genres:
  - Sci-fi
  - Classics
tags:
  - book
---
```

## Step 4: set the start date

When you start a book:

1. Run "MetaEdit: Run" in its note.
2. Pick `started`.
3. Choose the date in "Edit started" and click **Save**.

![The Edit started modal showing Obsidian's native date picker widget](../../../assets/media/native-date-widget.png)

The value is saved as a date, not as quoted text.

## Step 5: update status and genres

Run "MetaEdit: Run" and pick `status`. The prompt lists your values and filters as you type.

Type a value that isn't in the list, like `On Hold`, and two rows appear: `Use "On Hold"` uses it once, and `Save "On Hold" as a choice` adds it to the list.

![The status Auto Property prompt with "On Hold" typed, showing the Use and Save-as-a-choice rows](../../../assets/media/autoprop-single-select.png)

`genres` lets you pick several. Current genres start checked, new ones have a "new" badge, and Enter adds what you typed. Check "Also add new values to this property's choice list" to keep new genres, then click **Confirm**.

![The genres Multi Auto Property prompt with checkboxes, a "new" badge on an unlisted value, and the Also-add-new-values checkbox](../../../assets/media/autoprop-multi-select.png)

## Step 6: the bookshelf

Put this in `Bookshelf.md`:

````md
```dataview
TABLE author, status, rating, started, genres
FROM "Library"
SORT status ASC, rating DESC
```
````

Or group by status:

````md
```dataview
TABLE rows.file.link AS Book, rows.author AS Author, rows.rating AS Rating
FROM "Library"
GROUP BY status
```
````

`rating` is a real number and `started` a real date, so sorting works as expected: 10 sorts after 9.

## Going further

- Ask for `status` and `genres` when you create a note: [Templater metadata prompts](/cookbook/templater-metadata-prompts/).
- Add `type: book` to every note in `Library/` at once: [bulk cleanups](/cookbook/bulk-cleanups/#recipe-1-stamp-a-type-on-a-folder).
- More on lists: [lists and multi-values](/guides/lists-and-multi-values/).
