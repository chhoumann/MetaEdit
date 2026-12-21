---
title: Installation
description: Install MetaEdit from Obsidian's Community plugins browser or from a GitHub release, and check that it loaded.
sidebar:
  order: 1
---

MetaEdit installs like any other Obsidian community plugin. There is nothing to configure before your first edit.

## Requirements

| | |
| --- | --- |
| MetaEdit version | 1.12.2 (current) |
| Obsidian version | 1.13.4 or newer |
| Platforms | Desktop and mobile, with the same features on both |

:::note[On an older Obsidian?]
Obsidian's plugin updater installs the newest MetaEdit release your app can run. On Obsidian 1.12.7 to 1.13.3 that is MetaEdit 1.10.3. On anything older than 1.12.7 it is 1.8.4, which predates [native property editing](/guides/edit-properties/). Update Obsidian to get the current release.
:::

## Install from the Community plugins browser

1. Open **Settings** and go to **Community plugins**. If this is your first community plugin, turn off Restricted mode when Obsidian asks.
2. Select **Browse** and search for **MetaEdit**.
3. Select **Install**, then **Enable**.

Then go to the [quick start](/getting-started/quick-start/) and make your first edit.

## Install manually

Use this if your device can't reach the plugin browser, or you want a specific release:

1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest GitHub release](https://github.com/chhoumann/MetaEdit/releases/latest).
2. Create the folder `.obsidian/plugins/metaedit/` in your vault and put the three files in it.
3. Reload Obsidian, then enable **MetaEdit** under **Settings** -> **Community plugins**.

## Check that it loaded

MetaEdit has no ribbon icon. To confirm it is running:

- Open the command palette (`⌘/Ctrl+P`) and search for **MetaEdit: Run**. If the command is listed, the plugin is loaded.
- Right-click a `.md` file in the file explorer. You should see **Edit Meta** with a pencil icon.

If **Edit Meta** is missing, check that **Right-click menu** is on in MetaEdit's settings. It is on by default. See the [settings reference](/reference/settings/#right-click-menu).

## Plugins that pair well

MetaEdit works on its own. These plugins add to it:

| Plugin | What it adds |
| --- | --- |
| [Dataview](https://obsidian.md/plugins?id=dataview) | Queries the inline `key:: value` fields MetaEdit edits. MetaEdit reads and writes those fields without it. |
| [Kanban](https://obsidian.md/plugins?id=obsidian-kanban) | Needed for the [Kanban board helper](/guides/kanban-helper/), which finds boards by the frontmatter key Kanban writes. |
| [Tracker](https://obsidian.md/plugins?id=obsidian-tracker) | Adds the "Tracker value (#tag:value)" action when you [edit body tags](/guides/edit-tags/). |
| [Templater](https://obsidian.md/plugins?id=templater-obsidian) / [Buttons](https://obsidian.md/plugins?id=buttons) | Call MetaEdit's [API](/api/overview/) from templates and buttons. The [cookbook](/cookbook/templater-metadata-prompts/) has recipes. |

## Next steps

- [Quick start](/getting-started/quick-start/)
- [What's new in 1.12](/getting-started/whats-new/) if you are upgrading
- [How metadata works in Obsidian](/concepts/metadata-in-obsidian/) for background
