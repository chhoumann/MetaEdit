---
title: API overview
description: Get MetaEdit's JavaScript API from a plugin, Templater, or Dataview, and learn the rules every method shares.
sidebar:
  label: "Overview"
---

MetaEdit has a JavaScript API with 14 methods. Other plugins, Templater templates, and `dataviewjs` blocks can use it to read and write note metadata. For shell scripts, see the [Obsidian CLI commands](/reference/commands-and-menus/#obsidian-cli).

## Get the API

MetaEdit creates the API when it loads. It lives on the plugin instance:

```js
const api = app.plugins.plugins["metaedit"].api;
```

Destructure the methods you need:

```js
const { update, autoprop } = app.plugins.plugins["metaedit"].api;
```

Only `api` is public. The plugin instance also has internals like `controller` and `bulkEditor`. They aren't part of the API and can change in any release.

## Check that MetaEdit is there

If your code might run where MetaEdit isn't installed or enabled, look the API up when you need it, not when your plugin starts. Plugin load order isn't guaranteed.

```js
function getMetaEditApi(app) {
	return app.plugins.plugins["metaedit"]?.api ?? null;
}

const api = getMetaEditApi(this.app);
if (!api) {
	new Notice("This action needs the MetaEdit plugin.");
	return;
}
```

## Rules every method follows

- **`file` is a `TFile` or a vault path.** A path is vault-relative and includes `.md`, like `"projects/task.md"`.
- **Files MetaEdit can't edit are ignored.** A missing path, an attachment, or a file outside the vault is treated as missing. Write methods resolve without writing, `getPropertyValue` and `getYamlPath` resolve to `undefined`, and `getPropertiesInFile` resolves to `[]`.
- **Most methods are async.** `await` them. `getFilesWithProperty` and `getAutoProperties` return values directly, and `onMetadataChange` returns an unsubscribe function.
- **API writes follow the same rules as the UI.** They go through MetaEdit's per-note write queue, and reserved keys are refused. See [how writes work](/concepts/write-safety/).
- **Failures reject the promise.** Reserved keys, invalid tag names, invalid YAML paths, and stale nested edits throw an `Error`, so wrap calls in `try`/`catch` in anything user-facing. One exception: `createYamlProperty` shows a notice and resolves when the property already exists.
- **`autoprop` can return `null`.** It does when Auto Properties are off, no Auto Property has that name, or the user cancels. See the [Auto Properties API](/api/auto-properties/).

## Methods

| Method | Returns | What it does |
| --- | --- | --- |
| [`getPropertyValue`](/api/properties/#getpropertyvalue) | `Promise<any>` | Read one property's value: YAML, inline field, or body tag |
| [`getPropertiesInFile`](/api/properties/#getpropertiesinfile) | `Promise<Property[]>` | List every property MetaEdit can read in a note |
| [`getFilesWithProperty`](/api/properties/#getfileswithproperty) | `TFile[]` | Find every note whose frontmatter has a key |
| [`update`](/api/properties/#update) | `Promise<void>` | Change an existing property |
| [`createYamlProperty`](/api/properties/#createyamlproperty) | `Promise<void>` | Add a top-level frontmatter property, never overwriting |
| [`addOrUpdateProperty`](/api/properties/#addorupdateproperty) | `Promise<void>` | Update a property if it exists, otherwise add it to frontmatter |
| [`appendDataviewField`](/api/properties/#appenddataviewfield) | `Promise<void>` | Add another inline field to the note body |
| [`getYamlPath`](/api/yaml-paths/#getyamlpath) | `Promise<any>` | Read a nested frontmatter value, like `book.meta.rating` |
| [`updateYamlPath`](/api/yaml-paths/#updateyamlpath) | `Promise<void>` | Change an existing nested value; never creates anything |
| [`addOrUpdateYamlPath`](/api/yaml-paths/#addorupdateyamlpath) | `Promise<void>` | Set a nested value, creating missing parent objects |
| [`autoprop`](/api/auto-properties/#autoproppropertyname) | `Promise<string \| string[] \| null>` | Open an Auto Property prompt and return the choice |
| [`getAutoProperties`](/api/auto-properties/#getautoproperties) | `AutoProperty[]` | Get a copy of the Auto Properties settings |
| [`setAutoProperties`](/api/auto-properties/#setautopropertiesautoproperties) | `Promise<void>` | Replace all Auto Properties and save |
| [`onMetadataChange`](/api/events/) | `() => void` | Subscribe to metadata changes; returns an unsubscribe function |

For complete integrations, see the [API examples](/api/examples/).

## Types

The TypeScript contract is `IMetaEditApi` in [`src/IMetaEditApi.ts`](https://github.com/chhoumann/MetaEdit/blob/master/src/IMetaEditApi.ts):

```ts
export type MetaEditPropertyValue = unknown;
export type MetaEditUnsubscribe = () => void;
export type MetaEditYamlPath = string | readonly YamlPathSegment[]; // YamlPathSegment = string | number
export type MetaEditYamlPathOptions = {
	createParents?: boolean;
};
export type MetaEditAppendDataviewFieldOptions = {
	// Where to add the new inline field instance. Defaults to "afterLastMatch".
	location?: "afterLastMatch" | "end";
};

export interface MetaEditMetadataChange {
	file: TFile;
	data: string;
	cache: CachedMetadata;
	properties: Property[];
	previousProperties: Property[] | null;
}

export type MetaEditMetadataChangeCallback = (change: MetaEditMetadataChange) => void | Promise<void>;

export interface IMetaEditApi {
	autoprop: (propertyName: string) => Promise<string | string[] | null>;
	update: (propertyName: string, propertyValue: MetaEditPropertyValue, file: TFile | string) => Promise<void>;
	getPropertyValue: (propertyName: string, file: TFile | string) => Promise<any>;
	getFilesWithProperty: (propertyName: string) => TFile[];
	createYamlProperty: (propertyName: string, propertyValue: MetaEditPropertyValue, file: TFile | string) => Promise<void>;
	addOrUpdateProperty: (propertyName: string, propertyValue: MetaEditPropertyValue, file: TFile | string) => Promise<void>;
	appendDataviewField: (
		propertyName: string,
		propertyValue: MetaEditPropertyValue,
		file: TFile | string,
		options?: MetaEditAppendDataviewFieldOptions,
	) => Promise<void>;
	getYamlPath: (path: MetaEditYamlPath, file: TFile | string) => Promise<any>;
	updateYamlPath: (path: MetaEditYamlPath, propertyValue: MetaEditPropertyValue, file: TFile | string) => Promise<void>;
	addOrUpdateYamlPath: (
		path: MetaEditYamlPath,
		propertyValue: MetaEditPropertyValue,
		file: TFile | string,
		options?: MetaEditYamlPathOptions,
	) => Promise<void>;
	getPropertiesInFile: (file: TFile | string) => Promise<Property[]>;
	getAutoProperties: () => AutoProperty[];
	setAutoProperties: (autoProperties: AutoProperty[]) => Promise<void>;
	onMetadataChange: (callback: MetaEditMetadataChangeCallback) => MetaEditUnsubscribe;
}
```

`Property` is described under [`getPropertiesInFile`](/api/properties/#getpropertiesinfile), and `AutoProperty` under [`getAutoProperties`](/api/auto-properties/#getautoproperties).

## Versions

The YAML path methods, `getPropertiesInFile`, `getAutoProperties`, `setAutoProperties`, `onMetadataChange`, and the `options` argument of `appendDataviewField` arrived in 1.9.0. The rest is older. Since 1.12.0, attachments and files outside the vault are treated as missing. The [changelog](/help/changelog/) lists every change.
