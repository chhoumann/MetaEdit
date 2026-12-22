---
title: Lists and multi-values
description: Work with properties that hold more than one value, from genres and authors to inline fields with several entries.
---

Some properties hold more than one thing: a book has several genres, a project has several people.
How you edit them depends on where they live.

## Lists at the top of a note

Pick the property and you get one chip per value. Type to add, select the **x** to remove, and **Save**.

![The Edit genres window, with the chips Sci-fi and Classics](../../../assets/media/native-list-widget-light.png)
![The Edit genres window, with the chips Sci-fi and Classics](../../../assets/media/native-list-widget-dark.png)

Commas and links inside a chip are safe. `Doe, Jane` stays one value.

If the property holds a single value and should be a list, [change its type](/guides/edit-properties/#change-the-type) to List.

## Several values in an inline field

An inline field is one piece of text, so MetaEdit treats it as one value unless you say otherwise. To edit `genres:: sci-fi, classics` one genre at a time, tell MetaEdit which fields are lists:

1. Open MetaEdit's settings and set **Edit mode** to **List for chosen properties**.
2. Select **List properties**, then **+**, and add the name. Upper and lower case count.

![MetaEdit's Editing settings, with Edit mode set to List for chosen properties and two List properties](../../../assets/media/edit-mode-some-multi-light.png)
![MetaEdit's Editing settings, with Edit mode set to List for chosen properties and two List properties](../../../assets/media/edit-mode-some-multi-dark.png)

Now picking that field shows its values one by one. Choose a value to change it, or **Add to end** and **Add to beginning** to add one. The result is saved with commas between the values.

Choose **List** instead if you want every inline field to work this way.

:::note[What else Edit mode changes]
Lists at the top of a note always show chips, whatever this setting says. It does affect single values that MetaEdit writes there in a few other ways: with [bulk edit](/guides/bulk-edit/), when [moving a field](/guides/delete-and-transform/) to the top, and from scripts. With list mode on for that name, those are saved as a list with one item.
:::

## Pick several values from your own list

For genres, moods, or anything else with a known set of answers, an [Auto Property](/guides/auto-properties/) set to **Multi** gives you checkboxes. It works the same for properties and inline fields.
