/** The views of the landing page's working model. Astro renders the first one, the browser builds every later one. */

import type { Growth } from './garden';

/** Text or an element, as plain data that needs neither a DOM nor HTML strings. */
export type View = string | ViewElement;
export interface ViewElement {
	tag: string;
	attrs: Record<string, string | undefined>;
	children: View[];
}

const h = (tag: string, attrs: ViewElement['attrs'] = {}, ...children: (View | View[] | undefined)[]): ViewElement => ({
	tag,
	attrs,
	children: children.flat().filter((child) => child !== undefined),
});

export type Kind = 'text' | 'number' | 'date' | 'list' | 'tags';
export interface Prop {
	key: string;
	kind: Kind;
	value: string | string[];
}
export interface Inline {
	key: string;
	value: string;
}
export interface Note {
	props: Prop[];
	inline: Inline[];
	tag: string;
}
/** The last edit, so the note can show the old value next to the new one. */
export interface Change {
	key: string;
	from: View[];
}
export interface Row {
	name: string;
	status: string;
	format: string[];
}

/** The edit the first frame shows: status has just gone from Reading to Finished. */
export const opening: Change = { key: 'status', from: ['Reading'] };

export const freshNote = (): Note => ({
	props: [
		{ key: 'author', kind: 'text', value: 'Frank Herbert' },
		{ key: 'status', kind: 'text', value: 'Finished' },
		{ key: 'rating', kind: 'number', value: '8' },
		{ key: 'started', kind: 'date', value: '2026-06-14' },
		{ key: 'genres', kind: 'list', value: ['Sci-fi', 'Classics'] },
		{ key: 'tags', kind: 'tags', value: ['book'] },
	],
	inline: [{ key: 'due', value: '2026-07-15' }],
	tag: 'book-club',
});

export const freshShelf = (): Row[] => [
	{ name: 'Dune', status: 'Finished', format: [] },
	{ name: 'Piranesi', status: 'Finished', format: ['Hardcover'] },
	{ name: 'Project Hail Mary', status: 'Reading', format: [] },
	{ name: 'The Left Hand of Darkness', status: 'To Read', format: ['Paperback'] },
];

export const presets: Record<string, { about: string; multi: boolean; choices: string[] }> = {
	status: {
		about: 'Where this book is in your reading.',
		multi: false,
		choices: ['To Read', 'Reading', 'Finished', 'Abandoned'],
	},
	genres: { about: '', multi: true, choices: ['Sci-fi', 'Classics', 'Fantasy', 'Mystery', 'Non-fiction'] },
};

// Lucide outlines, the icon set Obsidian uses.
const paths = {
	arrow: 'M4 12h16M14 6l6 6-6 6',
	check: 'M20 6 9 17l-5-5',
	text: 'M17 6.100H3M21 12.100H3M15.100 18H3',
	number:
		'M14 14h4v6h-4zM6 4h4v6H6zM6 20h4M14 10h4M6 14h2v6M14 4h2v6',
	date: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z',
	list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
	tags: 'M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42ZM7.5 7.5h.01',
	trash: 'M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6',
	move: 'M14 3h1M19 3h2v2M21 9v1M14 10h1M3 14h7v7H3zM10 3H7a2 2 0 0 0-2 2v5M2 7l3 3 3-3',
	close: 'M18 6 6 18M6 6l12 12',
	chevron: 'm6 9 6 6 6-6',
	table: 'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 9h18M3 15h18M9 9v12',
	plus: 'M5 12h14M12 5v14',
	enter: 'M20 4v7a4 4 0 0 1-4 4H4M9 10l-5 5 5 5',
} as const;
const icon = (name: keyof typeof paths): ViewElement =>
	h(
		'svg',
		{
			viewBox: '0 0 24 24',
			fill: 'none',
			stroke: 'currentColor',
			'stroke-width': '1.75',
			'stroke-linecap': 'round',
			'stroke-linejoin': 'round',
			'aria-hidden': 'true',
		},
		h('path', { d: paths[name] }),
	);

const chipClass = (kind: Kind) => (kind === 'tags' ? 'ob-tag' : 'ob-chip');

export const shown = ({ kind, value }: Prop): View[] => {
	if (Array.isArray(value)) return value.flatMap((v, i) => [...(i ? [' '] : []), h('span', { class: chipClass(kind) }, v)]);
	if (kind === 'date') {
		const [y, m, d] = value.split('-');
		return y && m && d ? [`${m}/${d}/${y}`] : [];
	}
	return value ? [value] : [];
};

/** Rows that stay visible on a phone, where the note has to share the screen with the menu. */
const core = ['author', 'status', 'rating'];

export function noteView(note: Note, change?: Change): View[] {
	const was = (key: string) =>
		change?.key === key && change.from.length > 0
			? [h('s', {}, change.from), h('span', { class: 'ob-arrow' }, icon('arrow'))]
			: [];
	const isNew = (key: string) => (change?.key === key ? 'is-new' : undefined);
	const field = (f: Inline, before = '', after = '') =>
		h(
			'span',
			{ class: change?.key === f.key ? 'ob-inline is-new' : 'ob-inline', 'data-prop': f.key },
			`${before}${f.key}:: `,
			was(f.key),
			`${f.value}${after}`,
		);
	const due = note.inline.find((f) => f.key === 'due');
	const rest = note.inline.filter((f) => f !== due);
	return [
		h('p', { class: 'ob-title' }, 'Dune'),
		h(
			'dl',
			{ class: 'ob-props' },
			note.props.map((p) => {
				const now = shown(p);
				return h(
					'div',
					{ 'data-prop': p.key, class: isNew(p.key), 'data-core': core.includes(p.key) ? '' : undefined },
					h('dt', {}, icon(p.kind), p.key),
					h(
						'dd',
						{},
						was(p.key),
						h('span', { class: 'ob-now' }, now.length > 0 ? now : h('span', { class: 'ob-faint' }, 'Empty')),
					),
				);
			}),
		),
		h(
			'div',
			{ class: 'ob-body' },
			h(
				'p',
				{},
				'Borrowed from Sam for ',
				h('span', { class: change?.key === '#' ? 'ob-tag is-new' : 'ob-tag', 'data-prop': '#' }, `#${note.tag}`),
				'. Return it before the next meeting',
				due && [' ', field(due, '(', ')')],
				'.',
			),
			rest.map((f) => h('p', {}, field(f))),
		),
	];
}

export function shelfView(rows: Row[], changed: string[] = []): View[] {
	return [
		h('p', { class: 'ob-title' }, 'Library'),
		h(
			'table',
			{ class: 'ob-table' },
			h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Note'), h('th', { scope: 'col' }, 'format'))),
			h(
				'tbody',
				{},
				rows.map((r) =>
					h(
						'tr',
						{},
						h('td', { class: 'ob-link' }, r.name),
						h('td', { class: changed.includes(r.name) ? 'is-new' : undefined }, r.format.join(', ')),
					),
				),
			),
		),
	];
}

/** The plant in the scene follows the note's status. */
const growths: Record<string, Growth> = { '': 'sprout', 'To Read': 'sprout', Finished: 'bloom', Abandoned: 'wilted' };
export const growthOf = (status: string): Growth => growths[status] ?? 'growing';

const button = (attrs: ViewElement['attrs'], ...children: (View | View[] | undefined)[]) =>
	h('button', { type: 'button', ...attrs }, ...children);
const textInput = (attrs: ViewElement['attrs']) => h('input', { type: 'text', autocomplete: 'off', ...attrs });
const foot = (...buttons: ViewElement[]) => h('div', { class: 'ob-foot' }, buttons);
const submit = (label: string) => h('button', { class: 'ob-cta' }, label);
const cancel = button({ class: 'ob-btn', 'data-do': 'back' }, 'Cancel');

export function pickerView(note: Note): View[] {
	const row = ({ key }: { key: string }) =>
		h(
			'li',
			{ 'data-key': key },
			button({ class: 'ob-row', 'data-do': 'edit', 'data-key': key }, key),
			button(
				{ class: 'ob-act', 'data-do': 'delete', 'data-key': key, 'aria-label': `Delete ${key}`, title: 'Delete property' },
				icon('trash'),
			),
			button(
				{
					class: 'ob-act',
					'data-do': 'move',
					'data-key': key,
					'aria-label': `Move ${key} between the top of the note and its text`,
					title: 'Transform to YAML ⇄ Dataview',
				},
				icon('move'),
			),
		);
	return [
		h('div', { class: 'ob-search' }, textInput({ 'data-filter': '', 'aria-label': 'Filter properties', spellcheck: 'false' })),
		h(
			'ul',
			{ class: 'ob-rows' },
			h('li', { 'data-key': 'new yaml property' }, button({ class: 'ob-row ob-strong', 'data-do': 'new' }, 'New YAML property')),
			h(
				'li',
				{ 'data-key': 'new dataview field' },
				button({ class: 'ob-row ob-strong', 'data-do': 'new-inline' }, 'New Dataview field'),
			),
			h('li', { 'data-key': '#' }, button({ class: 'ob-row', 'data-do': 'edit', 'data-key': '#' }, `#${note.tag}`)),
			note.props.map(row),
			note.inline.map(row),
		),
	];
}

const close = button({ class: 'ob-x', 'data-do': 'back', 'aria-label': 'Back to the menu' }, icon('close'));
const typeNames: Record<Kind, string> = { text: 'Text', number: 'Number', date: 'Date', list: 'List', tags: 'Tags' };
const typeOf = (kind: Kind) => h('span', { class: 'ob-type' }, icon(kind), typeNames[kind]);

/** Obsidian's one-row property editor, as MetaEdit opens it. */
export function widgetView(p: Prop): View[] {
	const input = Array.isArray(p.value)
		? h(
				'span',
				{ class: 'ob-chips' },
				p.value.map((v, i) =>
					h(
						'span',
						{ class: chipClass(p.kind) },
						v,
						button({ 'data-do': 'unchip', 'data-index': String(i), 'aria-label': `Remove ${v}` }, icon('close')),
					),
				),
				textInput({ 'data-chip': '', 'aria-label': 'Add a value' }),
			)
		: textInput({ type: p.kind, 'data-value': '', value: p.value, 'aria-label': p.key });
	return [
		close,
		h(
			'form',
			{ 'data-save': p.key },
			h('h3', {}, `Edit ${p.key}`),
			h('div', { class: 'ob-widget' }, typeOf(p.kind), input),
			foot(submit('Save'), cancel),
		),
	];
}

export function promptView(title: string, save: string, value: string): View[] {
	return [
		close,
		h(
			'form',
			{ 'data-save': save },
			h('h3', { class: 'ob-center' }, title),
			textInput({ class: 'ob-input', 'data-value': '', value, 'aria-label': title }),
		),
	];
}

export function newPropertyView(): View[] {
	return [
		close,
		h(
			'form',
			{ 'data-save': '+' },
			h('h3', {}, 'New property'),
			h(
				'div',
				{ class: 'ob-widget' },
				typeOf('text'),
				textInput({ 'data-name': '', placeholder: 'Property name', 'aria-label': 'Property name' }),
				textInput({ 'data-value': '', placeholder: 'Empty', 'aria-label': 'Value' }),
			),
			foot(submit('Add'), cancel),
		),
	];
}

export function presetView(key: string, current: string[]): View[] {
	const { about, multi, choices } = presets[key]!;
	if (!multi)
		return [
			close,
			h('h3', {}, key),
			h('p', { class: 'ob-about' }, about),
			textInput({
				class: 'ob-input',
				'data-pick': '',
				placeholder: 'Pick a value, or type a new one',
				'aria-label': 'Pick a value, or type a new one',
			}),
			h('ul', { class: 'ob-options', 'data-options': '' }, optionRows(key, '', current[0])),
		];
	const extra = current.filter((v) => !choices.includes(v));
	return [
		close,
		h(
			'form',
			{ 'data-save': key },
			h('h3', {}, key),
			textInput({
				class: 'ob-input',
				'data-add': '',
				placeholder: 'Type a value and press Enter to add it',
				'aria-label': 'Add a value',
			}),
			h(
				'div',
				{ class: 'ob-choices' },
				[...choices, ...extra].map((c) =>
					h('label', {}, h('input', { type: 'checkbox', value: c, checked: current.includes(c) ? '' : undefined }), c),
				),
			),
			foot(submit('Confirm')),
		),
	];
}

export function optionRows(key: string, typed: string, current?: string): View[] {
	const q = typed.trim();
	const hits = presets[key]!.choices.filter((c) => c.toLowerCase().includes(q.toLowerCase()));
	const option = (value: string, label: string, mark?: ViewElement, learn = false) => {
		const on = value === current;
		return h(
			'li',
			{},
			button(
				{
					'data-do': 'choose',
					'data-key': key,
					'data-value': value,
					'data-learn': learn ? '' : undefined,
					'aria-current': on ? 'true' : undefined,
				},
				mark,
				label,
				on ? icon('check') : undefined,
			),
		);
	};
	return hits.length > 0
		? hits.map((c) => option(c, c))
		: [option(q, `Use "${q}"`, icon('enter')), option(q, `Save "${q}" as a choice`, icon('plus'), true)];
}

export function policyView(): View[] {
	const option = (policy: string, title: string, text: string) =>
		button({ class: 'ob-policy', 'data-do': 'bulk', 'data-policy': policy }, h('strong', {}, title), h('span', {}, text));
	return [
		h('h3', {}, '2 notes already have "format"'),
		h('p', { class: 'ob-about' }, 'Choose how to handle notes that already define this property.'),
		option('skip', 'Skip notes that already have it', 'Only add the property where it is missing. Nothing is overwritten.'),
		option('merge', 'Merge into a list', 'Add "Ebook" to the existing value(s) as a list, without duplicating.'),
		option('confirm', 'Overwrite existing values', 'Replace the current value. This cannot be undone.'),
	];
}

export function confirmView(): View[] {
	return [
		button({ class: 'ob-x', 'data-do': 'policy', 'aria-label': 'Close' }, icon('close')),
		h('h3', {}, 'Overwrite "format" across 4 notes?'),
		h('p', {}, 'Existing values will be replaced wherever the property is present. Bulk edits cannot be undone with Ctrl+Z.'),
		foot(button({ class: 'ob-danger', 'data-do': 'bulk', 'data-policy': 'overwrite' }, 'Overwrite')),
	];
}
