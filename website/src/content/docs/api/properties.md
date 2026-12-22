---
title: Property methods
description: Read, create, update, and append note properties with MetaEdit's JavaScript API, covering YAML frontmatter, inline Dataview fields, and body tags.
sidebar:
  label: "Property methods"
---

These seven methods read and write properties by name. They follow the [shared API rules](/api/overview/#rules-every-method-follows): `file` is a `TFile` or a vault path, files MetaEdit can't edit are ignored, and failures reject the promise.

The snippets work in Templater templates and `dataviewjs` blocks. Templater ones pass `tp.file.path(true)`, which returns the vault-relative path MetaEdit expects.

## Reading properties

### `getPropertyValue()`

```ts
getPropertyValue(propertyName: string, file: TFile | string): Promise<any>
```

Returns the value of the first property named `propertyName`. A nested YAML value can be read by its path, so `getPropertyValue("book.progress.page", file)` works.

| Property | Returns |
| --- | --- |
| YAML frontmatter | The parsed value: string, number, boolean, array, or object |
| Inline field | The value as a string |
| Body tag | The tag itself, with `#`, like `"#topic"` |

Resolves to `undefined` when the file or property doesn't exist. It never throws for a missing property. Use `getPropertiesInFile()` if you need to tell a missing property from an empty one.

```js
// dataviewjs: show this note's rating
const { getPropertyValue } = app.plugins.plugins["metaedit"].api;
const rating = await getPropertyValue("rating", dv.current().file.path);
dv.paragraph(rating !== undefined ? `Rated ${rating}` : "Not rated yet");
```

### `getPropertiesInFile()`

```ts
getPropertiesInFile(file: TFile | string): Promise<Property[]>
```

Returns every property MetaEdit can read in the note: body tags, then YAML frontmatter (top-level keys, then nested values), then inline fields. Resolves to `[]`, never `undefined`, when the file can't be used.

Each entry looks like this:

| Field | Type | Meaning |
| --- | --- | --- |
| `key` | `string` | The property name. For a tag, the tag with `#`. For a nested value, its path, like `"book.meta.rating"` |
| `content` | `any` | The value. For a tag, the same as `key` |
| `type` | `MetaType` | A number: `0` YAML, `1` inline field, `2` tag |
| `path` | `(string \| number)[]` | Nested YAML only: the path as segments, like `["book", "meta", "rating"]` |
| `rootKey` | `string` | Nested YAML only: the top-level key |
| `isNested`, `isVirtual` | `boolean` | `true` on nested YAML entries |
| `position` | `{ start, end, line }` | Tags and inline fields: where that occurrence sits in the note |

Things to know:

- `MetaType` isn't exported on the API, so compare against `0`, `1`, and `2`.
- Each occurrence of a body tag or inline field is its own entry.
- Nested scalar values get an entry keyed by their path, like `"a.b[0].c"`. Elements of a plain list, like `a[0]`, don't.
- Inline fields in frontmatter or ordinary code blocks are skipped. Fields in Admonition `ad-*` blocks are included.
- Frontmatter is read from the file. If the YAML is malformed, MetaEdit falls back to Obsidian's metadata cache, and tags and inline fields are still returned.

```js
// dataviewjs: list everything MetaEdit sees in this note
const { getPropertiesInFile } = app.plugins.plugins["metaedit"].api;
const props = await getPropertiesInFile(dv.current().file.path);
dv.table(["Key", "Type", "Value"], props.map((p) => [p.key, p.type, p.content]));
```

### `getFilesWithProperty()`

```ts
getFilesWithProperty(propertyName: string): TFile[]
```

Returns right away; no `await`. Returns every vault Markdown note whose top-level frontmatter has the key `propertyName`, using Obsidian's metadata cache. A key with a falsy value, like `published: false` or `count: 0`, still counts.

Only top-level YAML keys are checked. Inline fields, tags, and nested keys aren't. Notes Obsidian hasn't indexed yet are missed.

```js
// dataviewjs: link every note with a rating
const { getFilesWithProperty } = app.plugins.plugins["metaedit"].api;
dv.list(getFilesWithProperty("rating").map((f) => dv.fileLink(f.path)));
```

## Writing properties

Four methods write. They differ in what they do when the property exists or is missing:

| Method | Property exists | Property missing |
| --- | --- | --- |
| `update` | Changes it (every inline field with that name) | Does nothing |
| `createYamlProperty` | Leaves it, shows a notice | Adds it to frontmatter |
| `addOrUpdateProperty` | Changes it, wherever it is | Adds it to frontmatter |
| `appendDataviewField` | Adds another inline field | Adds the first inline field |

Frontmatter writes refuse `__proto__`, `constructor`, and `prototype` with `"{key}" is a reserved property name and cannot be written to frontmatter.` See [how writes work](/concepts/write-safety/#reserved-property-names-are-refused).

### `update()`

```ts
update(propertyName: string, propertyValue: unknown, file: TFile | string): Promise<void>
```

Changes an existing property. If the file or property doesn't exist, it resolves without writing. Use `addOrUpdateProperty()` to create missing properties.

What happens depends on the property:

- **Top-level YAML.** The value is written as given, so numbers, booleans, arrays, and objects keep their type.
- **Nested YAML.** A path like `book.progress.page` changes the nested value. The write checks that the value hasn't changed since MetaEdit read it, and rejects if it has. See [concurrency](/api/yaml-paths/#concurrency).
- **`tags` or `tag`.** `#` is removed, the value is split on commas and spaces, blanks are dropped, and the result is saved as a list. An empty result removes the key.
- **Inline field.** The value is converted to a string and written to every field with that name in the note. To add a field instead, use `appendDataviewField()`. Wrappers like `[key:: value]` are kept, and frontmatter and code blocks are never touched.
- **Body tag.** A name starting with `#` renames a tag. See below.

```js
const { update } = app.plugins.plugins["metaedit"].api;
await update("status", "done", "tasks/Write docs.md");
```

#### Renaming body tags

When `propertyName` is a body tag, including `#`, `update` renames the first occurrence of that tag in the note. The rest of the line is untouched. The API can't target a later occurrence.

```js
// The first #topic in the note becomes #science
await update("#topic", "science", file);
```

The value becomes one tag: `"science"` becomes `#science`, never `#topic/science`. A value with spaces, commas, or punctuation, or one that's all digits, rejects with `'{value}' is not a valid tag name.` If the note changed and the tag isn't where MetaEdit read it, the write rejects with `could not locate the tag '{tag}' to edit - the note may have changed since it was opened. Reopen and try again.`

MetaEdit doesn't rename tags across the vault. Use Obsidian's Tag pane for that.

### `createYamlProperty()`

```ts
createYamlProperty(propertyName: string, propertyValue: unknown, file: TFile | string): Promise<void>
```

Adds a top-level frontmatter property, creating the frontmatter block if needed. If the key exists, the note is left alone and MetaEdit shows `Frontmatter in file '{name}' already has property '{key}'. Will not add.` The promise still resolves.

The value is shaped before writing:

- `tags` or `tag` is turned into a list of tags without `#`.
- [Edit mode](/reference/settings/#edit-an-inline-field-one-value-at-a-time) applies. Under "List", or "List for chosen properties" with the key listed, a single value is stored as a one-item list, unless an active Auto Property with that name is set to "Single".

```js
// Templater: mark a new note as not reviewed yet
const { createYamlProperty } = app.plugins.plugins["metaedit"].api;
await createYamlProperty("reviewed", false, tp.file.path(true));
```

### `addOrUpdateProperty()`

```ts
addOrUpdateProperty(propertyName: string, propertyValue: unknown, file: TFile | string): Promise<void>
```

If a property with that name exists anywhere, a YAML key, a nested path, an inline field, or a body tag, this works exactly like `update()`. Otherwise it adds a top-level frontmatter key.

- The note decides where the value goes. If it has an inline `rating:: 3`, `addOrUpdateProperty("rating", 5, file)` changes that field instead of adding YAML.
- The create path doesn't apply Edit mode. The value is written as given, except that `tags` and `tag` are still turned into a list.

```js
// Templater: record when the note was last processed
const { addOrUpdateProperty } = app.plugins.plugins["metaedit"].api;
await addOrUpdateProperty("last-processed", tp.date.now("YYYY-MM-DD"), tp.file.path(true));
```

### `appendDataviewField()`

```ts
appendDataviewField(
	propertyName: string,
	propertyValue: unknown,
	file: TFile | string,
	options?: { location?: "afterLastMatch" | "end" },
): Promise<void>
```

Adds a new `name:: value` line to the body and leaves existing fields with that name alone. Arrays are joined with `", "`, and other values are converted to strings.

| `location` | Where the line goes |
| --- | --- |
| `"afterLastMatch"` (default) | After the last line with that field, or at the end of the body if there isn't one |
| `"end"` | After the last line of the body |

The line never goes inside frontmatter or an ordinary code block, and the note's line endings are kept.

```js
// Templater: add a pick to a watchlist without touching earlier ones
const { appendDataviewField } = app.plugins.plugins["metaedit"].api;
await appendDataviewField("watch", "[[Dune: Part Two]]", tp.file.path(true));
```

## Related pages

- [YAML path methods](/api/yaml-paths/) for nested frontmatter
- [Auto Properties API](/api/auto-properties/) to ask the user for a value before writing it
- [Metadata change events](/api/events/) to react when metadata changes
- [API examples](/api/examples/) and the [Templater recipe](/cookbook/templater-metadata-prompts/)
