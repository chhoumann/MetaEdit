import {
	confirmView,
	freshNote,
	freshShelf,
	growthOf,
	newPropertyView,
	noteView,
	opening,
	optionRows,
	pickerView,
	policyView,
	presets,
	presetView,
	promptView,
	shelfView,
	widgetView,
	shown,
	type Change,
	type Kind,
	type Prop,
	type View,
} from './demo-view';

type Tab = 'edit' | 'preset' | 'folder';

const deck = document.querySelector<HTMLElement>('[data-deck]')!;
const tabs = [...deck.querySelectorAll<HTMLButtonElement>('[role=tab]')];
const page = deck.querySelector<HTMLElement>('[data-page]')!;
const panel = deck.querySelector<HTMLElement>('[data-panel]')!;
const toast = deck.querySelector<HTMLElement>('[data-toast]')!;
const again = deck.querySelector<HTMLButtonElement>('[data-again]')!;

const plants = new Map(
	[...document.querySelectorAll<HTMLElement>('[data-plant]')].map((el) => [el.dataset.plant!, el] as const),
);

let tab: Tab = 'edit';
let note = freshNote();
let shelf = freshShelf();
let editing: Prop | null = null;
/** How the property being edited looked before, for the old value in the note. */
let before: View[] = [];

const values = (key: string): string[] => {
	const value = note.props.find((p) => p.key === key)?.value ?? [];
	return Array.isArray(value) ? value : [value];
};

/** Write a property on the label of a note's plant, and grow the plant to match the note's status. */
function label(name: string, key: string, value: string, status: string) {
	const plant = plants.get(name)!;
	const [k, v] = [plant.querySelector('[data-key]')!, plant.querySelector('[data-text]')!];
	const text = value || 'Empty';
	plant.querySelector<SVGGElement>('.plant')!.dataset.growth = growthOf(status);
	if (k.textContent === key && v.textContent === text) return;
	k.textContent = key;
	v.textContent = text;
	v.classList.toggle('is-empty', !value);
	const tag = plant.querySelector<HTMLElement>('.label')!;
	tag.classList.remove('is-new');
	void tag.offsetWidth; // Restarts the animation.
	tag.classList.add('is-new');
}

/** Keep the bed in step with the notes. Dune's label shows the property that changed last. */
function tend(changed = 'status') {
	for (const row of shelf) {
		if (tab === 'folder') label(row.name, 'format', row.format.join(', '), row.status);
		else if (row.name !== 'Dune') label(row.name, 'status', row.status, row.status);
	}
	if (tab === 'folder') return;
	const status = values('status')[0] ?? '';
	if (changed === '#') return label('Dune', 'tag', `#${note.tag}`, status);
	const inline = note.inline.find((f) => f.key === changed);
	const key = inline || note.props.some((p) => p.key === changed) ? changed : 'status';
	label('Dune', key, inline?.value ?? values(key).join(', '), status);
}

/** Mark a property in the note and its row in the menu, so it's clear they're the same thing. */
function light(key?: string) {
	for (const el of page.querySelectorAll<HTMLElement>('[data-prop]')) el.classList.toggle('is-lit', el.dataset.prop === key);
	for (const el of panel.querySelectorAll<HTMLElement>('.ob-rows li')) el.classList.toggle('is-on', el.dataset.key === key);
}

const svgTags = new Set(['svg', 'path']);

/** The DOM node for a view. */
function build(view: View): Node | string {
	if (typeof view === 'string') return view;
	const el = svgTags.has(view.tag)
		? document.createElementNS('http://www.w3.org/2000/svg', view.tag)
		: document.createElement(view.tag);
	for (const [name, value] of Object.entries(view.attrs)) if (value !== undefined) el.setAttribute(name, value);
	el.append(...view.children.map(build));
	return el;
}

function render(el: Element, views: View[]) {
	el.replaceChildren(...views.map(build));
	el.normalize(); // Text split over several nodes is shaped differently from the same text in one.
}

/** Swap the menu. `focus` is off when nobody asked for it, so the page never jumps. */
function open(views: View[], focus = true, key?: string) {
	render(panel, views);
	light(key);
	panel.hidden = false;
	again.hidden = true;
	toast.hidden = true;
	if (focus) {
		const field = panel.querySelector<HTMLInputElement>('input:not([type=checkbox])') ?? panel.querySelector('button');
		field?.focus({ preventScroll: true });
		if (field instanceof HTMLInputElement && field.type === 'text') field.select();
	}
}

/** The value of a property as the note shows it. */
function display(key: string): View[] {
	const prop = note.props.find((p) => p.key === key);
	if (prop) return shown(prop);
	const value = note.inline.find((f) => f.key === key)?.value;
	return value ? [value] : [];
}

function paint(changed?: string) {
	const same = changed !== undefined && JSON.stringify(before) === JSON.stringify(display(changed));
	const change: Change | undefined = changed === undefined ? undefined : { key: changed, from: same ? [] : before };
	render(page, noteView(note, change));
	before = [];
	tend(changed);
}

/** Close the menu so the change in the note is in plain sight. */
function done(changed?: string) {
	if (tab !== 'folder') paint(changed);
	panel.hidden = true;
	again.hidden = false;
	again.focus({ preventScroll: true });
}

function start(next: Tab, focus: boolean) {
	tab = next;
	deck.classList.remove('is-intro');
	deck.dataset.active = next;
	for (const t of tabs) {
		const on = t.dataset.tab === next;
		t.setAttribute('aria-selected', String(on));
		t.tabIndex = on ? 0 : -1;
	}
	if (next === 'folder') {
		shelf = freshShelf();
		render(page, shelfView(shelf));
		tend();
		open(policyView(), focus);
	} else {
		note = freshNote();
		shelf = freshShelf();
		tend(next === 'edit' ? 'status' : 'genres');
		render(page, noteView(note, next === 'edit' ? opening : undefined));
		const key = next === 'edit' ? 'status' : 'genres';
		before = display(key);
		open(presetView(key, values(key)), focus, key);
	}
}

const kindOf = (value: string): Kind =>
	/^\d{4}-\d{2}-\d{2}$/.test(value) ? 'date' : /^-?\d+(\.\d+)?$/.test(value) ? 'number' : 'text';

function edit(key: string) {
	before = key === '#' ? [] : display(key);
	if (key === '#') return open(promptView(`Rename #${note.tag} to`, '#', note.tag), true, key);
	if (presets[key] && note.props.some((p) => p.key === key)) return open(presetView(key, values(key)), true, key);
	const prop = note.props.find((p) => p.key === key);
	if (prop) {
		editing = { ...prop, value: Array.isArray(prop.value) ? [...prop.value] : prop.value };
		return open(widgetView(editing), true, key);
	}
	const field = note.inline.find((f) => f.key === key);
	if (field) open(promptView(`Enter a new value for ${key}`, key, field.value), true, key);
}

function move(key: string) {
	before = [];
	const prop = note.props.find((p) => p.key === key);
	if (prop && note.inline.some((f) => f.key === key)) {
		toast.textContent = `MetaEdit could not transform '${key}': An inline field with this name already exists.`;
		toast.hidden = false;
		return;
	}
	if (prop) {
		note.props = note.props.filter((p) => p !== prop);
		note.inline.push({ key, value: Array.isArray(prop.value) ? prop.value.join(', ') : prop.value });
	} else {
		const field = note.inline.find((f) => f.key === key);
		if (!field) return;
		note.inline = note.inline.filter((f) => f !== field);
		note.props.push({ key, kind: 'text', value: field.value });
	}
	done(key);
}

function bulk(policy: string) {
	if (policy === 'confirm') return open(confirmView());
	const had = shelf.filter((r) => r.format.length > 0).length;
	const changed: string[] = [];
	for (const row of shelf) {
		if (row.format.length > 0 && policy === 'skip') continue;
		row.format = policy === 'merge' ? [...row.format, 'Ebook'] : ['Ebook'];
		changed.push(row.name);
	}
	render(page, shelfView(shelf, changed));
	tend();
	done();
	const rest = policy === 'skip' ? 'skipped' : policy === 'merge' ? 'merged' : 'overwritten';
	toast.textContent = `MetaEdit bulk "format": ${shelf.length - had} added, ${had} ${rest} across ${shelf.length} notes.`;
	toast.hidden = false;
}

function save(form: HTMLFormElement) {
	const key = form.dataset.save!;
	const value = form.querySelector<HTMLInputElement>('[data-value]')?.value.trim() ?? '';
	if (key === '+' || key === '+inline') {
		const name = form.querySelector<HTMLInputElement>('[data-name]')?.value.trim() || form.dataset.name || '';
		if (key === '+') {
			if (!name || note.props.some((p) => p.key === name)) return;
			note.props.push({ key: name, kind: kindOf(value), value });
			return done(name);
		}
		if (!value) return;
		if (!name) {
			open(promptView('Enter a property value', '+inline', ''));
			panel.querySelector('form')!.dataset.name = value;
			return;
		}
		note.inline.push({ key: name, value });
		return done(name);
	}
	if (key === '#') {
		const next = value.replace(/^#/, '');
		if (!/^[\p{L}\d_/-]*[\p{L}_-][\p{L}\d_/-]*$/u.test(next)) {
			toast.textContent = `'${value}' is not a valid tag name. Tags cannot contain spaces or commas.`;
			toast.hidden = false;
			return;
		}
		note.tag = next;
		return done('#');
	}
	const prop = note.props.find((p) => p.key === key);
	if (prop && presets[key]?.multi) {
		prop.value = [...form.querySelectorAll<HTMLInputElement>('input:checked')].map((i) => i.value);
	} else if (prop && editing) {
		const chip = form.querySelector<HTMLInputElement>('[data-chip]')?.value.trim();
		prop.value = Array.isArray(editing.value) ? [...editing.value, ...(chip ? [chip] : [])] : value;
	} else {
		const field = note.inline.find((f) => f.key === key);
		if (field && value) field.value = value;
	}
	done(key);
}

const actions: Record<string, (el: HTMLElement) => void> = {
	edit: (el) => edit(el.dataset.key!),
	delete: (el) => {
		before = [];
		note.props = note.props.filter((p) => p.key !== el.dataset.key);
		note.inline = note.inline.filter((f) => f.key !== el.dataset.key);
		done();
	},
	move: (el) => move(el.dataset.key!),
	new: () => open(newPropertyView()),
	'new-inline': () => open(promptView('Enter a property name', '+inline', '')),
	back: () => open(pickerView(note)),
	policy: () => open(policyView()),
	bulk: (el) => bulk(el.dataset.policy!),
	again: () => {
		if (tab === 'folder') return start('folder', true);
		open(pickerView(note));
	},
	unchip: (el) => {
		if (!editing || !Array.isArray(editing.value)) return;
		editing.value.splice(Number(el.dataset.index), 1);
		open(widgetView(editing), true, editing.key);
	},
	choose: (el) => {
		const { key, value } = el.dataset as { key: string; value: string };
		if (el.hasAttribute('data-learn')) presets[key]!.choices.push(value);
		const prop = note.props.find((p) => p.key === key);
		if (!prop) return;
		before = display(key);
		prop.value = value;
		paint(key);
		// Stays open here, unlike in Obsidian, so you can keep clicking and watch the note.
		open(presetView(key, values(key)), false, key);
	},
};

deck.addEventListener('click', (event) => {
	deck.classList.remove('is-intro');
	const el = (event.target as Element).closest<HTMLElement>('[data-do]');
	if (el) actions[el.dataset.do!]?.(el);
});

panel.addEventListener('submit', (event) => {
	event.preventDefault();
	save(event.target as HTMLFormElement);
});

panel.addEventListener('input', (event) => {
	const el = event.target as HTMLInputElement;
	if (el.matches('[data-filter]')) {
		const q = el.value.trim().toLowerCase();
		for (const li of panel.querySelectorAll<HTMLElement>('.ob-rows li'))
			li.hidden = !(li.dataset.key === '#' ? `#${note.tag}` : li.dataset.key!).toLowerCase().includes(q);
	}
	if (el.matches('[data-pick]')) render(panel.querySelector('[data-options]')!, optionRows('status', el.value, values('status')[0]));
});

panel.addEventListener('keydown', (event) => {
	const el = event.target as HTMLInputElement;
	if (event.key === 'Escape' && tab === 'edit') return actions.back!(panel);
	if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
		const stops = [...panel.querySelectorAll<HTMLElement>('[data-filter],[data-pick],.ob-rows li:not([hidden]) .ob-row,.ob-options button,.ob-policy')];
		const at = stops.indexOf(el);
		if (at < 0) return;
		event.preventDefault();
		stops[(at + (event.key === 'ArrowDown' ? 1 : -1) + stops.length) % stops.length]!.focus({ preventScroll: true });
		return;
	}
	if (event.key !== 'Enter') return;
	if (el.matches('[data-filter]')) panel.querySelector<HTMLElement>('.ob-rows li:not([hidden]) .ob-row')?.click();
	if (el.matches('[data-pick]')) panel.querySelector<HTMLElement>('.ob-options button')?.click();
	if (el.matches('[data-chip]') && el.value.trim() && editing && Array.isArray(editing.value)) {
		event.preventDefault();
		editing.value.push(el.value.trim());
		open(widgetView(editing), true, editing.key);
	}
	if (el.matches('[data-add]') && el.value.trim()) {
		event.preventDefault();
		const picked = [...panel.querySelectorAll<HTMLInputElement>('input:checked')].map((i) => i.value);
		open(presetView('genres', [...new Set([...picked, el.value.trim()])]), true, 'genres');
	}
});

// Pointing at a row shows where that property lives in the note.
const point = (event: Event) => {
	const row = (event.target as Element).closest<HTMLElement>('.ob-rows li');
	if (row) light(row.dataset.key);
};
panel.addEventListener('pointerover', point);
panel.addEventListener('focusin', point);

// Clicking a property in the note opens it, like "Edit Meta" on a property does.
page.addEventListener('click', (event) => {
	const key = (event.target as Element).closest<HTMLElement>('[data-prop]')?.dataset.prop;
	if (key) edit(key);
});
for (const t of tabs) t.addEventListener('click', () => start(t.dataset.tab as Tab, false));
deck.querySelector('[role=tablist]')!.addEventListener('keydown', (event) => {
	const step = { ArrowRight: 1, ArrowLeft: -1 }[(event as KeyboardEvent).key];
	if (!step) return;
	event.preventDefault();
	const next = tabs[(tabs.findIndex((t) => t.dataset.tab === tab) + step + tabs.length) % tabs.length]!;
	start(next.dataset.tab as Tab, false);
	next.focus();
});
