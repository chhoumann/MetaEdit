/** The markup of the landing page's working model. Astro renders the first view with it, the browser every later one. */

import type { Growth } from './garden';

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
	from: string;
}
export interface Row {
	name: string;
	status: string;
	format: string[];
}

/** The edit the first frame shows: status has just gone from Reading to Finished. */
export const opening: Change = { key: 'status', from: 'Reading' };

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

export const esc = (text: string): string =>
	text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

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
export const icon = (name: keyof typeof paths): string =>
	`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;

const chips = (values: string[], kind: Kind): string =>
	values.map((v) => `<span class="${kind === 'tags' ? 'ob-tag' : 'ob-chip'}">${esc(v)}</span>`).join(' ');

export const shown = ({ kind, value }: Prop): string => {
	if (Array.isArray(value)) return chips(value, kind);
	if (kind === 'date') {
		const [y, m, d] = value.split('-');
		return y && m && d ? `${esc(m)}/${esc(d)}/${esc(y)}` : '';
	}
	return esc(value);
};

/** Rows that stay visible on a phone, where the note has to share the screen with the menu. */
const core = ['author', 'status', 'rating'];

export function noteView(note: Note, change?: Change): string {
	const was = (key: string) =>
		change?.key === key && change.from ? `<s>${change.from}</s><span class="ob-arrow">${icon('arrow')}</span>` : '';
	const isNew = (key: string) => (change?.key === key ? ' class="is-new"' : '');
	const field = (f: Inline, wrap = false) =>
		`<span class="ob-inline${change?.key === f.key ? ' is-new' : ''}" data-prop="${esc(f.key)}">${wrap ? '(' : ''}${esc(f.key)}:: ${was(f.key)}${esc(f.value)}${wrap ? ')' : ''}</span>`;
	const due = note.inline.find((f) => f.key === 'due');
	const rest = note.inline.filter((f) => f !== due);
	return `
		<p class="ob-title">Dune</p>
		<dl class="ob-props">${note.props
			.map(
				(p) =>
					`<div data-prop="${esc(p.key)}"${isNew(p.key)}${core.includes(p.key) ? ' data-core' : ''}><dt>${icon(p.kind)}${esc(p.key)}</dt><dd>${was(p.key)}<span class="ob-now">${shown(p) || '<span class="ob-faint">Empty</span>'}</span></dd></div>`,
			)
			.join('')}</dl>
		<div class="ob-body">
			<p>Borrowed from Sam for <span class="ob-tag${change?.key === '#' ? ' is-new' : ''}" data-prop="#">#${esc(note.tag)}</span>. Return it before the next meeting${due ? ` ${field(due, true)}` : ''}.</p>
			${rest.map((f) => `<p>${field(f)}</p>`).join('')}
		</div>`;
}

export function shelfView(rows: Row[], changed: string[] = []): string {
	return `
		<p class="ob-title">Library</p>
		<table class="ob-table">
			<thead><tr><th scope="col">Note</th><th scope="col">format</th></tr></thead>
			<tbody>${rows
				.map(
					(r) =>
						`<tr><td class="ob-link">${esc(r.name)}</td><td${changed.includes(r.name) ? ' class="is-new"' : ''}>${esc(r.format.join(', '))}</td></tr>`,
				)
				.join('')}</tbody>
		</table>`;
}

/** The plant in the scene follows the note's status. */
const growths: Record<string, Growth> = { '': 'sprout', 'To Read': 'sprout', Finished: 'bloom', Abandoned: 'wilted' };
export const growthOf = (status: string): Growth => growths[status] ?? 'growing';

export function pickerView(note: Note): string {
	const row = (key: string, label: string) =>
		`<li data-key="${esc(key)}"><button type="button" class="ob-row" data-do="edit" data-key="${esc(key)}">${esc(label)}</button>
			<button type="button" class="ob-act" data-do="delete" data-key="${esc(key)}" aria-label="Delete ${esc(label)}" title="Delete property">${icon('trash')}</button>
			<button type="button" class="ob-act" data-do="move" data-key="${esc(key)}" aria-label="Move ${esc(label)} between the top of the note and its text" title="Transform to YAML ⇄ Dataview">${icon('move')}</button></li>`;
	return `
		<div class="ob-search"><input type="text" data-filter aria-label="Filter properties" autocomplete="off" spellcheck="false"></div>
		<ul class="ob-rows">
			<li data-key="new yaml property"><button type="button" class="ob-row ob-strong" data-do="new">New YAML property</button></li>
			<li data-key="new dataview field"><button type="button" class="ob-row ob-strong" data-do="new-inline">New Dataview field</button></li>
			<li data-key="#"><button type="button" class="ob-row" data-do="edit" data-key="#">#${esc(note.tag)}</button></li>
			${note.props.map((p) => row(p.key, p.key)).join('')}
			${note.inline.map((f) => row(f.key, f.key)).join('')}
		</ul>`;
}

const close = `<button type="button" class="ob-x" data-do="back" aria-label="Back to the menu">${icon('close')}</button>`;
const typeNames: Record<Kind, string> = { text: 'Text', number: 'Number', date: 'Date', list: 'List', tags: 'Tags' };

/** Obsidian's one-row property editor, as MetaEdit opens it. */
export function widgetView(p: Prop): string {
	const input = Array.isArray(p.value)
		? `<span class="ob-chips">${p.value
				.map(
					(v, i) =>
						`<span class="${p.kind === 'tags' ? 'ob-tag' : 'ob-chip'}">${esc(v)}<button type="button" data-do="unchip" data-index="${i}" aria-label="Remove ${esc(v)}">${icon('close')}</button></span>`,
				)
				.join('')}<input type="text" data-chip aria-label="Add a value" autocomplete="off"></span>`
		: `<input type="${p.kind === 'text' ? 'text' : p.kind}" data-value value="${esc(p.value)}" aria-label="${esc(p.key)}" autocomplete="off">`;
	return `${close}<form data-save="${esc(p.key)}"><h3>Edit ${esc(p.key)}</h3>
		<div class="ob-widget"><span class="ob-type">${icon(p.kind)}${typeNames[p.kind]}</span>${input}</div>
		<div class="ob-foot"><button class="ob-cta">Save</button><button type="button" class="ob-btn" data-do="back">Cancel</button></div></form>`;
}

export function promptView(title: string, save: string, value: string): string {
	return `${close}<form data-save="${esc(save)}"><h3 class="ob-center">${esc(title)}</h3>
		<input class="ob-input" type="text" data-value value="${esc(value)}" aria-label="${esc(title)}" autocomplete="off"></form>`;
}

export function newPropertyView(): string {
	return `${close}<form data-save="+"><h3>New property</h3>
		<div class="ob-widget"><span class="ob-type">${icon('text')}Text</span><input type="text" data-name placeholder="Property name" aria-label="Property name" autocomplete="off"><input type="text" data-value placeholder="Empty" aria-label="Value" autocomplete="off"></div>
		<div class="ob-foot"><button class="ob-cta">Add</button><button type="button" class="ob-btn" data-do="back">Cancel</button></div></form>`;
}

export function presetView(key: string, current: string[]): string {
	const preset = presets[key]!;
	const extra = preset.multi ? current.filter((v) => !preset.choices.includes(v)) : [];
	return preset.multi
		? `${close}<form data-save="${esc(key)}"><h3>${esc(key)}</h3>
			<input class="ob-input" type="text" data-add placeholder="Type a value and press Enter to add it" aria-label="Add a value" autocomplete="off">
			<div class="ob-choices">${[...preset.choices, ...extra]
				.map(
					(c) =>
						`<label><input type="checkbox" value="${esc(c)}"${current.includes(c) ? ' checked' : ''}>${esc(c)}</label>`,
				)
				.join('')}</div>
			<div class="ob-foot"><button class="ob-cta">Confirm</button></div></form>`
		: `${close}<h3>${esc(key)}</h3><p class="ob-about">${esc(preset.about)}</p>
			<input class="ob-input" type="text" data-pick placeholder="Pick a value, or type a new one" aria-label="Pick a value, or type a new one" autocomplete="off">
			<ul class="ob-options" data-options>${optionRows(key, '', current[0])}</ul>`;
}

export function optionRows(key: string, typed: string, current?: string): string {
	const q = typed.trim();
	const hits = presets[key]!.choices.filter((c) => c.toLowerCase().includes(q.toLowerCase()));
	const option = (value: string, label: string, mark = '', learn = false) =>
		`<li><button type="button" data-do="choose" data-key="${esc(key)}" data-value="${esc(value)}"${learn ? ' data-learn' : ''}${value === current ? ' aria-current="true"' : ''}>${mark}${esc(label)}${value === current ? icon('check') : ''}</button></li>`;
	return hits.length > 0
		? hits.map((c) => option(c, c)).join('')
		: option(q, `Use "${q}"`, icon('enter')) + option(q, `Save "${q}" as a choice`, icon('plus'), true);
}

export function policyView(): string {
	const option = (policy: string, title: string, text: string) =>
		`<button type="button" class="ob-policy" data-do="bulk" data-policy="${policy}"><strong>${title}</strong><span>${text}</span></button>`;
	return `<h3>2 notes already have "format"</h3>
		<p class="ob-about">Choose how to handle notes that already define this property.</p>
		${option('skip', 'Skip notes that already have it', 'Only add the property where it is missing. Nothing is overwritten.')}
		${option('merge', 'Merge into a list', 'Add "Ebook" to the existing value(s) as a list, without duplicating.')}
		${option('confirm', 'Overwrite existing values', 'Replace the current value. This cannot be undone.')}`;
}

export function confirmView(): string {
	return `<button type="button" class="ob-x" data-do="policy" aria-label="Close">${icon('close')}</button><h3>Overwrite "format" across 4 notes?</h3>
		<p>Existing values will be replaced wherever the property is present. Bulk edits cannot be undone with Ctrl+Z.</p>
		<div class="ob-foot"><button type="button" class="ob-danger" data-do="bulk" data-policy="overwrite">Overwrite</button></div>`;
}
