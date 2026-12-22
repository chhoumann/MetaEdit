---
title: YAML path methods
description: Read and write nested YAML frontmatter values with MetaEdit's getYamlPath, updateYamlPath, and addOrUpdateYamlPath.
sidebar:
  label: "YAML paths"
---

`getYamlPath`, `updateYamlPath`, and `addOrUpdateYamlPath` read and write values inside nested frontmatter, addressed by a path like `book.meta.rating` or `book.quotes[0]`. They were added in MetaEdit 1.9.0.

The examples use this frontmatter:

```yaml
---
book:
  title: Dune
  meta:
    rating: 4
    progress:
      page: 217
  quotes:
    - Fear is the mind-killer.
    - A beginning is the time for taking the most delicate care.
---
```

The methods follow the [shared API rules](/api/overview/#rules-every-method-follows). Every failure below rejects the promise with an error whose `name` is `"YamlPathError"`.

## Path syntax

A path is a string or an array of segments:

```ts
type MetaEditYamlPath = string | readonly (string | number)[];
```

In a string, dots separate keys and `[N]` picks a list element:

| Path | Segments | Value in the example |
| --- | --- | --- |
| `"book.title"` | `["book", "title"]` | `"Dune"` |
| `"book.meta.progress.page"` | `["book", "meta", "progress", "page"]` | `217` |
| `"book.quotes[0]"` | `["book", "quotes", 0]` | `"Fear is the mind-killer."` |

A key containing a dot or bracket can't be written as a string. Pass an array:

```js
// frontmatter key "weird.key" with a nested "child"
await api.updateYamlPath(["weird.key", "child"], 1, file);
```

Invalid paths reject before anything is read or written:

| Input | Error |
| --- | --- |
| Not a string or array | `YAML path must be a string or path segment array.` |
| Empty string, blank string, or empty array | `YAML path cannot be empty.` |
| An empty segment, like `"a..b"` | `Invalid YAML path 'a..b'. Empty path segments are not supported.` |
| A part starting with a bracket, like `"[0].a"` | `Invalid YAML path '[0].a'. Bracket paths must follow a property name.` |
| A non-numeric index, like `"a[x]"` | `Invalid YAML path 'a[x]'. Only numeric array indexes are supported.` |
| An empty string segment in an array | `YAML path string segments cannot be empty.` |
| A negative or fractional index in an array | `YAML path array index '{segment}' must be a non-negative integer.` |

Writes also refuse `__proto__`, `constructor`, and `prototype` anywhere in the path with `Cannot write YAML path '{path}': '{segment}' is a reserved property name.` Reads aren't blocked. See [how writes work](/concepts/write-safety/#reserved-property-names-are-refused).

## `getYamlPath()`

```ts
getYamlPath(path: MetaEditYamlPath, file: TFile | string): Promise<any>
```

Reads the value at the path from the file. If the YAML can't be parsed, it falls back to Obsidian's metadata cache.

Resolves to `undefined` when the file can't be used, the note has no frontmatter, or the path doesn't exist. A missing key, the wrong container type, and an out-of-range index all read as `undefined`. Only invalid path syntax rejects.

```js
const api = app.plugins.plugins["metaedit"].api;
const rating = await api.getYamlPath("book.meta.rating", file); // 4
const isbn = await api.getYamlPath("book.meta.isbn", file); // undefined
```

## `updateYamlPath()`

```ts
updateYamlPath(path: MetaEditYamlPath, propertyValue: unknown, file: TFile | string): Promise<void>
```

Changes a value that already exists. The whole path, including the last segment, must exist. It never creates anything; use `addOrUpdateYamlPath()` for that.

```js
await api.updateYamlPath("book.meta.progress.page", 218, file);
await api.updateYamlPath("book.quotes[1]", "Fear is the little-death.", file);
```

It rejects when:

| Condition | Error |
| --- | --- |
| A parent is missing | `Cannot write YAML path: '{parentPath}' does not exist.` |
| The last segment is missing | `Cannot write YAML path '{path}': path does not exist.` |
| A key lands on something that isn't an object | `Cannot write YAML path '{path}': '{location}' is not an object.` |
| An index lands on something that isn't a list | `Cannot write YAML path '{path}': '{location}' is not an array.` |
| An index is out of range | `Cannot write YAML path '{path}': array index {n} is out of range.` |
| A reserved segment appears | `Cannot write YAML path '{path}': '{segment}' is a reserved property name.` |

## `addOrUpdateYamlPath()`

```ts
addOrUpdateYamlPath(
	path: MetaEditYamlPath,
	propertyValue: unknown,
	file: TFile | string,
	options?: { createParents?: boolean },
): Promise<void>
```

Sets the value at the path and creates what's missing. The last segment is always created if needed. Missing parents are created as empty objects when `createParents` is `true`, which is the default. The frontmatter block is created if the note has none.

```js
// Adds book.meta.finished
await api.addOrUpdateYamlPath("book.meta.finished", true, file);

// Builds review: { status: pending } from nothing
await api.addOrUpdateYamlPath("review.status", "pending", file);
```

It never creates lists:

- A missing parent that would need to be a list rejects with `Cannot create array parent at '{location}'. Array creation is not supported.`
- An index must already exist. You can't append by writing one past the end; that rejects with `Cannot write YAML path '{path}': array index {n} is out of range.`

Other failures match `updateYamlPath()`. With `createParents: false`, a missing parent rejects with `Cannot write YAML path: '{parentPath}' does not exist.`

## Concurrency

`updateYamlPath()`, `addOrUpdateYamlPath()`, and `update()` on a nested path each make one write through MetaEdit's per-note queue, so they don't race other MetaEdit writes to the same note. `getYamlPath()` doesn't wait for that queue, so it can return the old value while a write is pending. See [how writes work](/concepts/write-safety/).

`update()` on a nested path also checks that the value is still what it read. If the note changed in between, it rejects with:

```text
Cannot write YAML path '{path}': current value changed before update.
```

Read again and retry:

```js
const path = "book.meta.progress.page";
const page = await api.getYamlPath(path, file);
try {
	await api.update(path, page + 1, file);
} catch (error) {
	const current = await api.getYamlPath(path, file);
	await api.updateYamlPath(path, current + 1, file);
}
```

`updateYamlPath()` and `addOrUpdateYamlPath()` don't do this check. They write the value you pass.

## Examples

### Bump a nested rating from a dataviewjs button

```js
// dataviewjs
const api = app.plugins.plugins["metaedit"].api;
const path = dv.current().file.path;

const button = dv.el("button", "Rating +1");
button.onclick = async () => {
	const rating = await api.getYamlPath("book.meta.rating", path);
	await api.addOrUpdateYamlPath("book.meta.rating", (rating ?? 0) + 1, path);
};
```

### Set up a nested review object from a Templater template

```js
<%*
const { addOrUpdateYamlPath } = app.plugins.plugins["metaedit"].api;

tp.hooks.on_all_templates_executed(async () => {
	const file = tp.file.find_tfile(tp.file.path(true));
	await addOrUpdateYamlPath("review.status", "pending", file);
	await addOrUpdateYamlPath("review.due", tp.date.now("YYYY-MM-DD"), file);
});
%>
```

Templater writes the rendered template into the note after your code runs, which can overwrite frontmatter written during the render. `tp.hooks.on_all_templates_executed` runs after that write. The result:

```yaml
---
review:
  status: pending
  due: 2026-07-01
---
```

## Related pages

- [Property methods](/api/properties/): `update()` and `getPropertyValue()` also accept nested paths
- [API overview](/api/overview/)
- [What shows up in the menu](/concepts/what-metaedit-can-edit/#nested-properties), for how nested frontmatter is listed
