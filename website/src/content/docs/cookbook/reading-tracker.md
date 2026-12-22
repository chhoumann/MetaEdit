---
title: Build a reading tracker
description: Set up a folder of book notes with statuses and genres you pick from a list, and a bookshelf that sorts itself.
sidebar:
  label: Reading tracker
---

Each book gets a note. The note says who wrote it, where you are in it, and what you thought. A bookshelf page lists them all, sorted by status and rating.

Setting it up takes about ten minutes. After that, logging a book takes a few key presses.

You need a folder for the notes (this recipe uses `Library`) and, for the bookshelf at the end, the [Dataview](https://obsidian.md/plugins?id=dataview) plugin.

## 1. Decide what to keep track of

| Property | Type | For example |
| --- | --- | --- |
| `author` | Text | Frank Herbert |
| `status` | Text, picked from a list | Reading |
| `started` | Date | 2026-06-14 |
| `genres` | List, picked from a list | Sci-fi, Classics |
| `rating` | Number | 8 |

Leave out what you won't fill in. You can always add more later.

## 2. Write your lists

You'll set `status` and `genres` on every book, so let MetaEdit offer you the choices.

1. Open **Settings**, go to **MetaEdit**, and turn on **Auto Properties**.
2. Select **Preset values**, then **Add auto property**.
3. Name it `status`, keep it on **Single**, and add `To Read`, `Reading`, `Finished`, and `Abandoned`.
4. Add another called `genres`, choose **Multi**, and add the genres you read.

![Two Auto Properties in the settings: status, with four values, and genres, with five](../../../assets/media/autoprop-settings-light.png)
![Two Auto Properties in the settings: status, with four values, and genres, with five](../../../assets/media/autoprop-settings-dark.png)

## 3. Add your first book

Create a note in `Library` and name it after a book. Then open MetaEdit's menu and choose **New YAML property**:

1. Type `rating`, press Tab, and type `8`. If MetaEdit offers **Change to Number**, accept it. Press `Ctrl/⌘+Enter`.
2. Do the same for `author` and `started`. Accept the offer to make `started` a date.
3. For `status`, type the name and press Tab, then `Ctrl/⌘+Enter`. Your list comes up, and you pick from it. `genres` works the same way.

![Adding a rating: typing rati suggests rating, the type switches to Number, and 8 is typed as the value](../../../assets/media/fluid-property-create-light.gif)
![Adding a rating: typing rati suggests rating, the type switches to Number, and 8 is typed as the value](../../../assets/media/fluid-property-create-dark.gif)

You only choose the types once. From now on, your vault knows that `rating` is a number.

## 4. Keep it up to date

Finished a book? Open the menu, pick `status`, and choose `Finished`.

![The status window with the choices To Read, Reading, Finished, and Abandoned](../../../assets/media/autoprop-single-choices-light.png)
![The status window with the choices To Read, Reading, Finished, and Abandoned](../../../assets/media/autoprop-single-choices-dark.png)

You can do this from anywhere. Right-click the book in the file explorer, or a link to it in another note, and choose **Edit Meta**.

## 5. Put up the shelf

Create a note called `Bookshelf` and paste this in:

````md
```dataview
TABLE author, status, rating, started, genres
FROM "Library"
SORT status ASC, rating DESC
```
````

Every book in the folder is listed, and changes show up as you make them. To group the books by status instead:

````md
```dataview
TABLE rows.file.link AS Book, rows.author AS Author, rows.rating AS Rating
FROM "Library"
GROUP BY status
```
````

## Take it further

- Have new book notes [ask for the status and genres](/cookbook/templater-metadata-prompts/) as you create them.
- Already have a folder of books? [Fill in what's missing](/cookbook/bulk-cleanups/#fill-in-a-missing-property) in one go.
- Prefer a board? [Drag books between lanes](/cookbook/kanban-status-sync/) and let MetaEdit set the status.
