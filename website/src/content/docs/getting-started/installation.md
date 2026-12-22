---
title: Installation
description: Install MetaEdit from inside Obsidian, check that it's running, and see which Obsidian version you need.
---

MetaEdit installs from inside Obsidian, and there's nothing to set up before you use it.

1. Open **Settings** and go to **Community plugins**. If Obsidian asks you to turn off Restricted mode, do that first.
2. Select **Browse** and search for **MetaEdit**.
3. Select **Install**, then **Enable**.

Now open any note, press `Ctrl/⌘+P`, and type "MetaEdit". If **MetaEdit: Run** shows up, you're ready for your [first edits](/getting-started/quick-start/).

## What you need

| Requirement | Supported |
| --- | --- |
| Obsidian | 1.13.4 or newer |
| Devices | Windows, macOS, Linux, iOS, and Android |
| Other plugins | None |
| Current MetaEdit version | 1.12.2 |

:::note[On an older Obsidian?]
You can still install MetaEdit. Obsidian picks the newest version that works for you: 1.10.3 on Obsidian 1.12.7 to 1.13.3, and 1.8.4 on anything older. These docs describe the current version, so update Obsidian if something here is missing.
:::

## Where to find it

MetaEdit doesn't add a button to the sidebar. You open it in one of two ways:

- Run **MetaEdit: Run** from the command palette. Give it a hotkey if you use it a lot.
- Right-click a note and choose **Edit Meta**.

![Right-clicking the note Dune in the file explorer, with Edit Meta highlighted in the menu](../../../assets/media/edit-meta-file-menu-light.png)
![Right-clicking the note Dune in the file explorer, with Edit Meta highlighted in the menu](../../../assets/media/edit-meta-file-menu-dark.png)

If **Edit Meta** isn't there, turn on [Right-click menu](/reference/settings/#right-click-menu) in MetaEdit's settings.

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
