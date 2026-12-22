/**
 * The landing page's artwork: a glasshouse, and the plants in it. Each plant stands for a note and
 * carries its property on a label. Everything is flat two-tone SVG painted with CSS variables, so
 * one drawing works in both themes. The numbers are fixed, so every build draws the same thing.
 */

/** Repeatable noise in 0 to 1. */
const noise = (seed: number) => {
	let s = seed;
	return () => {
		s = (s * 16807) % 2147483647;
		return (s & 0xffff) / 0xffff;
	};
};
const n = (v: number) => Number(v.toFixed(1));
const points = (list: readonly (readonly [number, number])[]) => list.map(([x, y]) => `${n(x)},${n(y)}`).join(' ');

/** A leaf growing up from 0,0: a lit half and a shaded half that meet at the midrib. Light comes from above. */
function leaf(length: number, width: number, bend = 0, litSide: 1 | -1 = -1): string {
	const tip = `${n(bend)} ${n(-length)}`;
	const rib = `Q${n(bend * 0.15)} ${n(-length * 0.55)} 0 0`;
	const side = (s: 1 | -1) =>
		`M0 0C${n(s * width * 0.75)} ${n(-length * 0.12)} ${n(s * width * 0.82 + bend * 0.4)} ${n(-length * 0.62)} ${tip}${rib}Z`;
	return `<path class="lit" d="${side(litSide)}"/><path class="shade" d="${side(litSide === 1 ? -1 : 1)}"/>`;
}

/* The glasshouse ------------------------------------------------------------ */

const EYE = { x: 700, y: 600, height: 1.5, focal: 420 };
const project = (x: number, y: number, z: number): [number, number] => [
	EYE.x + (EYE.focal * x) / z,
	EYE.y - (EYE.focal * (y - EYE.height)) / z,
];
const HALF = 4.2;
const SPRING = 2.1;
/** Half-width, height pairs around one rib, floor to floor. */
const RIB: [number, number][] = [
	[-HALF, 0.4],
	[-HALF, 1.25],
	...Array.from({ length: 13 }, (_, i): [number, number] => {
		const a = Math.PI * (1 - i / 12);
		return [HALF * Math.cos(a), SPRING + 3 * Math.sin(a)];
	}),
	[HALF, 1.25],
	[HALF, 0.4],
];
const DEPTHS = [1, 1.7, 2.4, 3.1, 3.9, 4.8, 5.9, 7.2, 8.8, 11, 14];

function glass(): string {
	const rnd = noise(73);
	const panes: string[] = [];
	const ribs: string[] = [];
	for (let k = 0; k < DEPTHS.length - 1; k++) {
		const near = DEPTHS[k]!;
		const far = DEPTHS[k + 1]!;
		const t = k / (DEPTHS.length - 2);
		for (let j = 0; j < RIB.length - 1; j++) {
			const [a, b] = [RIB[j]!, RIB[j + 1]!];
			const quad = [project(...a, near), project(...b, near), project(...b, far), project(...a, far)] as const;
			if (quad.every(([x, y]) => x < 0 || x > 1440 || y < 0)) continue;
			panes.push(`<polygon points="${points(quad)}" style="--t:${n(t)};--r:${rnd().toFixed(2)}"/>`);
		}
		ribs.push(
			`<polyline points="${points(RIB.map(([x, y]) => project(x, y, far)))}" stroke-width="${n(Math.max(0.8, 13 / far))}"/>`,
		);
	}
	const purlins = RIB.map(([x, y], i) => {
		const [x1, y1] = project(x, y, 1);
		const [x2, y2] = project(x, y, 14);
		return `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" stroke-width="${i === 8 ? 2.5 : 1}"/>`;
	});
	const bar = (x1: number, y1: number, x2: number, y2: number) =>
		`<path d="M${project(x1, y1, 14).map(n).join(' ')}L${project(x2, y2, 14).map(n).join(' ')}"/>`;
	const top = (x: number) => SPRING + 3 * Math.sqrt(1 - (x / HALF) ** 2);
	const wall = `<polygon class="end" points="${points(RIB.map(([x, y]) => project(x, y, 14)))}"/>
		<g class="mullions">${[-2.8, -1.4, 0, 1.4, 2.8].map((x) => bar(x, 0, x, top(x))).join('')}${bar(-HALF, SPRING, HALF, SPRING)}${bar(-HALF, 1.2, HALF, 1.2)}${bar(-3.7, 3.4, 3.7, 3.4)}</g>`;
	return `${wall}<g class="panes">${panes.join('')}</g><g id="ribs" class="ribs">${purlins.join('')}${ribs.join('')}</g>`;
}

/** A clump of leaves standing in a bed. */
function clump(x: number, y: number, size: number, count: number, rnd: () => number): string {
	const leaves = Array.from({ length: count }, (_, i) => {
		const angle = -62 + (124 * i) / (count - 1) + (rnd() - 0.5) * 16;
		const length = size * (1.05 - Math.abs(angle) / 190) * (0.72 + rnd() * 0.45);
		return { angle, svg: `<g transform="rotate(${n(angle)})">${leaf(length, length * 0.2, angle * length * 0.0022)}</g>` };
	});
	// Outer leaves first, so the upright ones stand in front.
	leaves.sort((a, b) => Math.abs(b.angle) - Math.abs(a.angle));
	return `<g transform="translate(${n(x)} ${n(y)})">${leaves.map((l) => l.svg).join('')}</g>`;
}

function beds(): string {
	const rnd = noise(4021);
	const out: string[] = [];
	const quad = (cls: string, corners: [number, number, number][]) =>
		`<polygon class="${cls}" points="${points(corners.map((c) => project(...c)))}"/>`;
	out.push(quad('floor', [[-HALF, 0, 1], [HALF, 0, 1], [HALF, 0, 14], [-HALF, 0, 14]]));
	for (const z of DEPTHS.slice(1)) {
		const [x1, y] = project(-1.5, 0, z);
		const [x2] = project(1.5, 0, z);
		out.push(`<path class="joint" d="M${n(x1)} ${n(y)}H${n(x2)}" stroke-width="${n(5 / z)}"/>`);
	}
	for (const s of [-1, 1]) {
		out.push(quad('bed-top', [[s * 1.5, 0.45, 1], [s * HALF, 0.45, 1], [s * HALF, 0.45, 14], [s * 1.5, 0.45, 14]]));
		out.push(quad('bed-side', [[s * 1.5, 0, 1], [s * 1.5, 0.45, 1], [s * 1.5, 0.45, 14], [s * 1.5, 0, 14]]));
	}
	const rows = [12, 9.6, 7.9, 6.6, 5.5, 4.6, 3.8, 3.1, 2.5];
	rows.forEach((z, i) => {
		const depth = i / (rows.length - 1);
		out.push(`<g class="grown" style="--d:${depth.toFixed(2)}">`);
		for (const s of [-1, 1])
			for (const lane of [3.7, 2.9, 2.1]) {
				const [x, y] = project(s * (lane + (rnd() - 0.5) * 0.3), 0.45, z);
				const size = (EYE.focal / z) * (0.75 + rnd() * 0.75) * (lane > 3 ? 1.35 : 1);
				if (x > -160 && x < 1600) out.push(clump(x, y, size, 7 + Math.floor(rnd() * 4), rnd));
			}
		out.push('</g>');
	});
	return out.join('');
}

/** Large leaves close to the viewer, cropped by the sides of the page. */
function frame(): string {
	const big = (x: number, y: number, angle: number, length: number, width: number, bend: number) =>
		`<g transform="translate(${x} ${y}) rotate(${angle})">${leaf(length, width, bend)}</g>`;
	return `<g class="near">${[
		big(-30, 900, 4, 430, 108, 60),
		big(-60, 880, 34, 390, 96, 70),
		big(-40, 930, 62, 330, 84, 40),
		big(1470, 910, -6, 470, 116, -60),
		big(1500, 880, -36, 400, 100, -70),
		big(1480, 930, -64, 330, 84, -40),
	].join('')}</g>`;
}

export const glasshouse = (): string => `
	<defs>
		<radialGradient id="glow" gradientUnits="userSpaceOnUse" cx="${EYE.x}" cy="${EYE.y - 30}" r="620">
			<stop class="glow-in" offset="0"/><stop class="glow-mid" offset="0.32"/><stop class="glow-out" offset="1"/>
		</radialGradient>
		<linearGradient id="shaft" x1="0" y1="0" x2="0.35" y2="1"><stop class="shaft-in" offset="0"/><stop class="shaft-out" offset="1"/></linearGradient>
	</defs>
	<g id="glasshouse">
	${glass()}
	${beds()}
	<rect width="1440" height="900" fill="url(#glow)"/>
	<g class="shafts" fill="url(#shaft)"><path d="M318 0H468L860 780H560Z"/><path d="M560 0H620L960 780H850Z"/><path d="M60 0H190L470 780H250Z"/></g>
	${frame()}</g>`;

/** Leaves coming up from the bottom corners of a panel. */
export function thicket(): string {
	const rnd = noise(311);
	const row = (depth: number, spots: [number, number][]) =>
		`<g class="grown" style="--d:${depth}">${spots.map(([x, size]) => clump(x, 408, size, 9, rnd)).join('')}</g>`;
	return [
		row(0.1, [[250, 230], [470, 170], [760, 180], [990, 240]]),
		row(0.4, [[130, 260], [360, 170], [890, 190], [1110, 270]]),
		row(0.8, [[20, 270], [1220, 280]]),
	].join('');
}

/** The grass along the front of the scene, in the colour of the page under it. */
export function grass(): string {
	const rnd = noise(977);
	let d = 'M0 120V88';
	for (let x = 0; x < 1440; ) {
		const w = 7 + rnd() * 9;
		const swell = 86 + 7 * Math.sin(x / 118) + 5 * Math.sin(x / 41 + 1);
		const tall = 9 + rnd() * rnd() * 40;
		const lean = (rnd() - 0.5) * 18;
		d += `Q${n(x + w * 0.35)} ${n(swell - tall * 0.4)} ${n(x + w / 2 + lean)} ${n(swell - tall)}Q${n(x + w * 0.7)} ${n(swell - tall * 0.3)} ${n(Math.min(1440, x + w))} ${n(swell)}`;
		x += w;
	}
	return `<path d="${d}V120Z"/>`;
}

/* The plants ---------------------------------------------------------------- */

/** How far a plant has grown. `wilted` is for a note that was given up on. */
export type Growth = 'sprout' | 'growing' | 'bloom' | 'wilted';

export interface Species {
	height: number;
	/** How far the stem leans by the top, in pixels. */
	lean: number;
	leaves: number;
	length: number;
	width: number;
	/** Leaf angle from the stem at the bottom and at the top. */
	open: [number, number];
	petals: number;
	flower: number;
}

export const species: Record<string, Species> = {
	broad: { height: 318, lean: 22, leaves: 11, length: 118, width: 44, open: [78, 34], petals: 8, flower: 54 },
	slim: { height: 206, lean: -14, leaves: 12, length: 88, width: 18, open: [62, 26], petals: 5, flower: 31 },
	round: { height: 204, lean: 12, leaves: 11, length: 62, width: 38, open: [82, 44], petals: 6, flower: 33 },
	tall: { height: 232, lean: 16, leaves: 13, length: 74, width: 26, open: [74, 30], petals: 8, flower: 30 },
};

/** Where the stem ends at each stage, along its length. */
const REACH = { sprout: 0.24, growing: 0.66 };

/**
 * One plant, drawn whole. Each part names the stage it appears at (`p1` to `p3`), and the CSS
 * scales it in or out when `data-growth` changes, so growing is only a transition.
 */
export function plant(kind: Species, growth: Growth): string {
	const { height: h, lean, leaves, length, width, open, petals, flower } = kind;
	const at = (t: number): [number, number] => {
		const u = 1 - t;
		// A cubic with its middle pushed the other way, so the stem has some life in it.
		return [
			3 * u * u * t * (-lean * 0.6) + 3 * u * t * t * (lean * 0.9) + t ** 3 * lean,
			3 * u * u * t * (-h * 0.34) + 3 * u * t * t * (-h * 0.68) + t ** 3 * -h,
		];
	};
	const parts: string[] = [];
	for (let i = 0; i < leaves; i++) {
		const t = 0.13 + (0.8 * i) / (leaves - 1);
		const stage = t <= REACH.sprout ? 1 : t <= REACH.growing ? 2 : 3;
		const side = i % 2 ? 1 : -1;
		const [x, y] = at(t);
		const taper = Math.sin(Math.PI * (0.24 + 0.62 * t));
		const angle = side * (open[0] + (open[1] - open[0]) * t);
		parts.push(
			`<g class="leaf p${stage}" style="--i:${i};--a:${n(angle)}deg;--w:${n(side * (150 - Math.abs(angle)))}deg" transform="translate(${n(x)} ${n(y)})"><g>${leaf(length * taper, width * taper, side * length * taper * 0.16, side === 1 ? -1 : 1)}</g></g>`,
		);
	}
	const tip = (t: number, stage: string, size: number) => {
		const [x, y] = at(t);
		return `<g class="leaf tip ${stage}" style="--i:0;--a:0deg;--w:120deg" transform="translate(${n(x)} ${n(y)})"><g>${leaf(size, size * 0.34, lean * 0.2)}</g></g>`;
	};
	const [fx, fy] = at(1);
	const petal = Array.from(
		{ length: petals },
		(_, i) => `<g transform="rotate(${n((360 / petals) * i)})">${leaf(flower, flower * 0.52)}</g>`,
	).join('');
	return `<g class="plant" data-growth="${growth}">
		<path class="stem" pathLength="100" d="M0 0C${n(-lean * 0.6)} ${n(-h * 0.34)} ${n(lean * 0.9)} ${n(-h * 0.68)} ${lean} ${-h}"/>
		${parts.join('')}${tip(REACH.sprout, 'only1', length * 0.42)}${tip(REACH.growing, 'only2', length * 0.5)}
		<g class="bloom" transform="translate(${n(fx)} ${n(fy)})"><g>${petal}<circle class="eye" r="${n(flower * 0.24)}"/></g></g>
	</g>`;
}
