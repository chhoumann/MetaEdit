---
title: Edit tags
description: Rename a tag in your text, change the last part of a nested tag, log a number for Tracker, and edit the tags at the top of a note.
---

Tags live in two places. A `#tag` in your text is a word MetaEdit renames for you, and the `tags` property at the top is a list you add to. Changing one never changes the other.

## Rename a tag in the text

1. Open the menu and pick the tag.
2. Type the new name. You can leave out the `#`.
3. Press Enter.

![The Rename window for the tag project/website-relaunch, with book typed and the tags book and book-club suggested](../../../assets/media/tag-rename-autocomplete-light.png)
![The Rename window for the tag project/website-relaunch, with book typed and the tags book and book-club suggested](../../../assets/media/tag-rename-autocomplete-dark.png)

MetaEdit suggests tags from your vault. What you type replaces the whole tag, so to file `#fantasy` under `#book`, type `book/fantasy`.

:::note[One tag, one spot]
This changes the tag you picked and nothing else. If the note has the same tag twice, each has its own row with a line number. To rename a tag in every note at once, use a plugin made for that, such as [Tag Wrangler](https://obsidian.md/plugins?id=tag-wrangler).
:::

## Change the last part of a nested tag

For a tag with a slash in it, like `#project/website-relaunch`, MetaEdit asks what you want to do first. **Edit last segment** changes only the part after the last slash.

![The two choices for the tag project/website-relaunch: Rename tag and Edit last segment](../../../assets/media/tag-action-chooser-light.png)
![The two choices for the tag project/website-relaunch: Rename tag and Edit last segment](../../../assets/media/tag-action-chooser-dark.png)

You can also pick that last part from a list. Create an [Auto Property](/guides/auto-properties/) named after everything before the slash, such as `#project`, and set it to **Single**.

## Log a number on a tag

If you use the [Tracker](https://obsidian.md/plugins?id=obsidian-tracker) plugin, you get a third choice: **Tracker value (#tag:value)**. Pick it on `#weight`, type `80`, and the tag becomes `#weight:80`. Do it again tomorrow and the number is replaced.

See [track daily numbers](/cookbook/tracker-metrics/) for the full setup. If the choice doesn't show up right after you install Tracker, restart Obsidian.

## Edit the tags at the top

Pick `tags` from the menu to get Obsidian's own tag field, with suggestions. Add or remove tags and select **Save**.

## What makes a valid tag

Letters, numbers, `_`, `-`, and `/`. Spaces, commas, and periods end a tag in Obsidian, and a tag can't be only numbers, so MetaEdit asks you to try again if you type one of those.

## Hide tags from the menu

If you never edit tags this way, turn on **Hide properties** and then **Hide file tags** in [the settings](/reference/settings/#tidy-up-a-crowded-menu). The `tags` property stays.
