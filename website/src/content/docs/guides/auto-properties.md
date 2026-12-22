---
title: Auto Properties
description: Write down the values a property can have, and pick from them every time you edit it.
---

Is it "In progress", "in-progress", or "Doing"? Once a property has been spelled three ways, half your notes stop showing up when you search for it.
An Auto Property is a list of values you write once. After that, MetaEdit shows you the list whenever you edit that property.

![The status window with the choices To Read, Reading, Finished, and Abandoned](../../../assets/media/autoprop-single-choices-light.png)
![The status window with the choices To Read, Reading, Finished, and Abandoned](../../../assets/media/autoprop-single-choices-dark.png)

## Set one up

1. Open **Settings**, go to **MetaEdit**, and turn on **Auto Properties**.
2. Select **Preset values**, then **Add auto property**.
3. Type the property's name exactly as it is in your notes. `Status` and `status` are different.
4. Choose **Single** to pick one value, or **Multi** to pick several.
5. Select **Add value** for each choice.

![Two Auto Properties in the settings: status, set to Single with four values, and genres, set to Multi with five](../../../assets/media/autoprop-settings-light.png)
![Two Auto Properties in the settings: status, set to Single with four values, and genres, set to Multi with five](../../../assets/media/autoprop-settings-dark.png)

There's no save button. Your changes are kept as you make them.

The description is optional. It shows up when you pick a value, so it's a good spot for a reminder like "Where this book is in your reading."

:::tip[Paste a whole list]
Paste a list into any value box and MetaEdit splits it up. Put each value on its own line if some of them contain commas.
:::

## Pick one value

Open the menu and pick the property. Type to narrow the choices, and press Enter.

If the value you want isn't there, type it. You can use it this once, or save it so it's there next time:

![The status window with On Hold typed, and the rows Use "On Hold" and Save "On Hold" as a choice](../../../assets/media/autoprop-single-select-light.png)
![The status window with On Hold typed, and the rows Use "On Hold" and Save "On Hold" as a choice](../../../assets/media/autoprop-single-select-dark.png)

## Pick several values

A **Multi** property shows checkboxes, with the values the note already has checked. Type something new and press Enter to add it, then select **Confirm**.

![The genres window with Sci-fi, Classics, and the new value Space opera checked, and a checkbox to add new values to the list](../../../assets/media/autoprop-multi-select-light.png)
![The genres window with Sci-fi, Classics, and the new value Space opera checked, and a checkbox to add new values to the list](../../../assets/media/autoprop-multi-select-dark.png)

New values are marked. Check **Also add new values to this property's choice list** to keep them for next time.

At the top of a note, your picks are saved as a list. In an inline field they're saved with commas between them.

## Where your list comes up

You'll see it when you edit the property, when you add it to a new note, and when you add it as an inline field. A list named after a nested tag, such as `#project`, also comes up when you [change the last part of that tag](/guides/edit-tags/#change-the-last-part-of-a-nested-tag).

[Bulk edit](/guides/bulk-edit/) is the exception. It takes whatever you type.

## If your list doesn't come up

Check that **Auto Properties** is still on, and that the name matches exactly, including upper and lower case. If two entries have the same name, only the first one counts.

Building templates? A script can [show the same list](/cookbook/templater-metadata-prompts/) and use the answer.
