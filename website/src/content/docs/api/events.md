---
title: Metadata change events
description: Subscribe to metadata changes across the vault with onMetadataChange, and compare MetaEdit's before and after snapshots to see what changed.
sidebar:
  label: "Change events"
---

`onMetadataChange` calls your code when a note's metadata changes. It hands you MetaEdit's parsed properties and the previous snapshot, so you can work out what changed. It was added in MetaEdit 1.9.0.

## Subscribe and unsubscribe

```ts
onMetadataChange(callback: (change) => void | Promise<void>): () => void
```

It returns an unsubscribe function. Call it when your plugin unloads, or register it with Obsidian:

```js
const unsubscribe = app.plugins.plugins["metaedit"].api.onMetadataChange((change) => {
	console.log(change.file.path, change.properties);
});

this.register(unsubscribe);
```

Calling unsubscribe twice is safe. MetaEdit also unsubscribes when MetaEdit itself unloads, but you still need your own cleanup so the callback stops when *your* plugin unloads.

## The change object

| Field | Type | Contents |
| --- | --- | --- |
| `file` | `TFile` | The note that changed |
| `data` | `string` | The note's full text |
| `cache` | `CachedMetadata` | Obsidian's metadata cache for the note |
| `properties` | `Property[]` | MetaEdit's snapshot: body tags, then YAML (top-level, then nested), then inline fields |
| `previousProperties` | `Property[] \| null` | The last snapshot this subscription sent for the note, or `null` the first time |

Entries have the same shape as [`getPropertiesInFile`](/api/properties/#getpropertiesinfile), except that they have no `position`. Compare `type` against `0` (YAML), `1` (inline field), and `2` (tag).

Both snapshots are copies, so changing them can't affect later events.

:::note[No built-in diff]
MetaEdit doesn't label a change as an add, rename, edit, or removal, because Obsidian's event doesn't say. Compare `previousProperties` and `properties` yourself.
:::

## When the callback runs

- **Only when properties change.** If the parsed properties match the previous snapshot, the callback isn't called, so body-only edits don't reach you. The first event for each note always fires, since there's nothing to compare against.
- **One at a time per note.** If your callback is async, the next event for the same note waits for it. Events for different notes don't wait for each other.
- **Errors don't end the subscription.** A thrown error or rejected promise is logged as `MetaEdit metadata change callback failed.` and the subscription continues.
- **Renames and deletes are tracked.** A renamed note keeps its previous snapshot. A deleted note's snapshot is dropped.
- **Vault Markdown notes only.** Attachments and files outside the vault never trigger the callback.

## Example: log status changes

This logs whenever a note under `projects/` changes its `status`:

```js
const api = app.plugins.plugins["metaedit"].api;

const statusOf = (properties) =>
	properties?.find((p) => p.key === "status" && !p.isVirtual)?.content ?? null;

const unsubscribe = api.onMetadataChange((change) => {
	if (!change.file.path.startsWith("projects/")) return;

	const before = statusOf(change.previousProperties);
	const after = statusOf(change.properties);
	if (before === after) return;

	console.log(`${change.file.path}: status ${before ?? "(not set)"} -> ${after ?? "(not set)"}`);
});

this.register(unsubscribe);
```

The first event for a note has `previousProperties: null`, so `before` reads `(not set)` even when the note already had a status. Treat the first event as the starting state if that matters to you.

:::caution[Keep the callback fast]
The callback runs for metadata changes across the whole vault. Return early for notes you don't care about, and keep slow work like network calls out of it.
:::

## Related pages

- [Property methods](/api/properties/)
- [How writes work](/concepts/write-safety/)
- [API examples](/api/examples/)
