---
title: Auto Properties API
description: Ask the user for an Auto Property value with autoprop, and read or replace the Auto Properties settings with getAutoProperties and setAutoProperties.
sidebar:
  label: "Auto Properties"
---

Three methods work with [Auto Properties](/guides/auto-properties/). `autoprop` opens the same value prompt users see in the picker. `getAutoProperties` and `setAutoProperties` read and replace the settings.

```js
const api = app.plugins.plugins["metaedit"].api;
```

## autoprop(propertyName)

```ts
autoprop(propertyName: string): Promise<string | string[] | null>
```

Finds the Auto Property named `propertyName`, matching exactly and case-sensitively, and opens its prompt, with its description if it has one. It only asks; it never writes to a file. Pass the result to [`update` or `addOrUpdateProperty`](/api/properties/) to write it.

| Returns | When |
| --- | --- |
| `string` | The Auto Property is Single |
| `string[]` | The Auto Property is Multi |
| `null` | Auto Properties are off, no Auto Property has that name, or the user cancelled |

:::caution[The settings toggle applies]
A configured Auto Property still returns `null` while "Auto Properties" is off in MetaEdit's settings. If a template stops prompting, check the toggle first.
:::

An Auto Property with no type set follows [Edit mode](/reference/settings/#edit-an-inline-field-one-value-at-a-time): under "List", or "List for chosen properties" with the name listed, it's multi-select.

In the prompt, the user can type a value that isn't in the list and use it once, or save it as a new choice.

![The Single Auto Property prompt for status, with its description "Where this book is in your reading.", the typed value "On Hold", and the rows Use "On Hold" and Save "On Hold" as a choice](../../../assets/media/autoprop-single-select-light.png)
![The Single Auto Property prompt for status, with its description "Where this book is in your reading.", the typed value "On Hold", and the rows Use "On Hold" and Save "On Hold" as a choice](../../../assets/media/autoprop-single-select-dark.png)

`autoprop` opens a modal, so call it only when someone is at the keyboard, not from background events.

:::tip[Multi results in Templater]
A Multi result is an array, so join it yourself. `?.` keeps a cancelled prompt from crashing the template, and `?? ""` keeps the text `undefined` out of the note:

```js
<% (await autoprop("genres"))?.join(", ") ?? "" %>
```
:::

## getAutoProperties()

```ts
getAutoProperties(): AutoProperty[]
```

Returns the configured Auto Properties right away; no `await`. Each entry:

```ts
{
	name: string;             // the property name the prompt matches
	choices: string[];        // the values to pick from
	description?: string;     // shown in the prompt; present only when set
	type?: "Single" | "Multi"; // present only when set; without it, Edit mode decides
}
```

You get a copy, so changing it doesn't change MetaEdit's settings. Pass it to `setAutoProperties` to save. The list is returned even while the feature is off.

## setAutoProperties(autoProperties)

```ts
setAutoProperties(autoProperties: AutoProperty[]): Promise<void>
```

Replaces the whole Auto Properties list and saves the settings. It doesn't merge, so start from `getAutoProperties()` and change that copy, or you'll drop the entries you left out.

The input is checked first. The promise rejects with a `TypeError` naming the bad index if:

- the argument isn't an array of objects
- an entry's `name` isn't a string
- an entry's `choices` isn't an array of strings
- `description` is present and isn't a string
- `type` is present and isn't `"Single"` or `"Multi"`

For example, passing something that isn't an array rejects with `TypeError: Auto Properties must be an array.`

- MetaEdit stores a copy of your input. Keys other than `name`, `choices`, `description`, and `type` are dropped.
- The save is queued with every other settings write, so it can't race the settings tab or a choice saved from a prompt.
- It doesn't turn the feature on or off.

## Examples

### Add a choice to an existing Auto Property

Safe to run more than once, because it skips the write when the choice exists:

```js
<%*
const api = app.plugins.plugins["metaedit"].api;

const autoProps = api.getAutoProperties();
const status = autoProps.find((p) => p.name === "status");

if (status && !status.choices.includes("On Hold")) {
	status.choices.push("On Hold");
	await api.setAutoProperties(autoProps);
}
_%>
```

### Prompt for two frontmatter properties

This template fills two properties as the note is created. `?? ""` keeps a cancelled prompt from writing `null`, and the brackets turn the joined Multi result into a YAML list:

```md
<%*
const { autoprop } = app.plugins.plugins["metaedit"].api;
_%>
---
status: <% (await autoprop("status")) ?? "" %>
genres: [<% (await autoprop("genres"))?.join(", ") ?? "" %>]
---

# <% tp.file.title %>
```

For more template patterns, see the [Templater recipe](/cookbook/templater-metadata-prompts/).
