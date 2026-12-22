---
title: Track daily numbers
description: "Log daily numbers like pages read as Tracker #tag:value tags with MetaEdit, and chart them with the Tracker plugin."
sidebar:
  label: "Daily numbers"
---

Log the pages you read, the glasses of water you drank, or the minutes you practiced in your daily note, and get a chart out of it.

The [Tracker](https://github.com/pyrochlore/obsidian-tracker) plugin draws charts from tags with a number on the end, like `#pages:30`. MetaEdit fills in the number for you: pick the tag, type the value, and the old one is replaced.

## What you need

- MetaEdit on Obsidian 1.13.4 or newer.
- The Tracker plugin, installed and enabled.

The "Tracker value (#tag:value)" action only appears when Tracker is installed. MetaEdit checks when it loads, so after installing Tracker, turn MetaEdit off and on again or restart Obsidian.

## Step 1: put the tags in your daily notes

Add the tags you want to track to your daily note template:

```md
# {{date}}

#pages #water

## Log
```

They must be body tags. Frontmatter `tags` never get a `:value`. Tags inside code blocks are invisible to MetaEdit, because Obsidian doesn't index them.

## Step 2: log today's value

1. Open today's note and run "MetaEdit: Run".
2. Pick `#pages`. If the tag appears twice, you'll see rows like `#pages (line 3, 1/2)`; pick the one you mean.
3. Choose "Tracker value (#tag:value)".

![The tag action chooser for the flat #pages tag with Tracker installed, showing the two rows Rename tag and Tracker value (#tag:value)](../../../assets/media/tag-action-chooser-tracker-light.png)
![The tag action chooser for the flat #pages tag with Tracker installed, showing the two rows Rename tag and Tracker value (#tag:value)](../../../assets/media/tag-action-chooser-tracker-dark.png)

4. In "Enter a Tracker value for #pages", type `30` and press Enter.

![The prompt titled Enter a Tracker value for #pages, with 30 typed](../../../assets/media/tracker-value-prompt-light.png)
![The prompt titled Enter a Tracker value for #pages, with 30 typed](../../../assets/media/tracker-value-prompt-dark.png)

The tag becomes:

```md
#pages:30 #water
```

Only that tag changes. The rest of the note stays exactly as it was. See [edit tags](/guides/edit-tags/#log-a-number-on-a-tag).

## Step 3: correct a value

Run the same steps on `#pages` again. The row still reads `#pages`, because `:30` is Tracker data, not part of the tag. Enter the new number and the old one is replaced:

```text
#pages:30  ->  #pages:42
```

It never becomes `#pages:42:30`. A comma or parenthesis right after the value stays, so `(#pages:30)` becomes `(#pages:42)`.

- Values can use letters, digits, and `. _ + -`, with no spaces.
- An empty value cancels.

## Step 4: chart it

Add a Tracker block to a dashboard note:

````md
```tracker
searchType: tag
searchTarget: pages
folder: Daily
startDate: 2026-06-01
endDate: 2026-06-30
line:
    title: Pages read
    yAxisLabel: pages
```
````

Change `folder` to where your daily notes live. See Tracker's documentation for more chart options.

## Limits

- Body tags only.
- One tag per edit, in one note.
- If the note changed after you opened the menu, MetaEdit refuses the write. Open the menu again and retry. See [troubleshooting](/help/troubleshooting/#tags).
