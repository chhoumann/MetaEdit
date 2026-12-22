---
title: Installation
description: Install MetaEdit from inside Obsidian, check that it's running, and see which Obsidian version you need.
---

MetaEdit installs from inside Obsidian, on a computer or a phone, and there's nothing to set up before you use it.

You need Obsidian 1.13.4 or newer, on desktop or mobile. No other plugins are required.

1. Open **Settings**. On a phone, swipe in from the left edge and tap the gear.
2. Go to **Community plugins**. If Obsidian asks you to turn off Restricted mode, do that first.
3. Select **Browse** and search for **MetaEdit**.
4. Select **Install**, then **Enable**.

## Check that it works

Open any note, press `Ctrl/⌘+P`, and type "MetaEdit". On a phone, swipe down on the note to get the same list of commands.

If **MetaEdit: Run** shows up, you're ready for your [first edits](/getting-started/quick-start/).

There's a second way in: right-click a note and choose **Edit Meta**. On a phone, press and hold the note instead.

![Right-clicking the note Dune in the file explorer, with Edit Meta highlighted in the menu](../../../assets/media/edit-meta-file-menu-light.png)
![Right-clicking the note Dune in the file explorer, with Edit Meta highlighted in the menu](../../../assets/media/edit-meta-file-menu-dark.png)

MetaEdit doesn't add a button to the sidebar. If **Edit Meta** is missing from the menu, turn on [Right-click menu](/reference/settings/#open-metaedit-with-a-right-click) in its settings.

:::note[On an older Obsidian?]
You can still install MetaEdit. Obsidian picks the newest version that works for you: 1.10.3 on Obsidian 1.12.7 to 1.13.3, and 1.8.4 on anything older. These docs describe the current version, 1.12.2, so update Obsidian if something here is missing.
:::

## Plugins it works well with

You don't need any of these, but MetaEdit gets along with them:

| Plugin | Together with MetaEdit |
| --- | --- |
| [Dataview](https://obsidian.md/plugins?id=dataview) | Dataview turns your properties into tables and lists. MetaEdit changes the values in them. |
| [Kanban](https://obsidian.md/plugins?id=obsidian-kanban) | Move a card and MetaEdit [updates the note it links to](/guides/kanban-helper/). |
| [Tracker](https://obsidian.md/plugins?id=obsidian-tracker) | Log a number on a tag, and Tracker [charts it](/cookbook/tracker-metrics/). |
| [Templater](https://obsidian.md/plugins?id=templater-obsidian) | Have a template [ask for properties](/cookbook/templater-metadata-prompts/) when you create a note. |

## Install by hand

Use this if your device can't reach the plugin browser, or you want a specific version.

1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/chhoumann/MetaEdit/releases/latest).
2. In your vault, create the folder `.obsidian/plugins/metaedit/` and put the three files in it.
3. Restart Obsidian and enable **MetaEdit** under **Settings** -> **Community plugins**.
