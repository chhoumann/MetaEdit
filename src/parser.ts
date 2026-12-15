import type {App, CachedMetadata, FrontMatterInfo, TFile} from "obsidian";
import {getFrontMatterInfo, parseYaml} from "obsidian";
import {MetaType} from "./Types/metaType";
import {formatYamlPath, isPlainYamlObject, isYamlScalarLeaf, type YamlPath} from "./yamlPath";
import type {TagPosition} from "./tagEditing";

export type Property = {
	key: string,
	content: any,
	type: MetaType,
	path?: YamlPath,
	rootKey?: string,
	isNested?: boolean,
	isVirtual?: boolean,
	// The exact span of a tag or inline field occurrence, so a structural
	// edit rewrites that one token in place instead of guessing by key.
	position?: TagPosition,
};
// Where to insert a newly appended inline field instance.
// - "afterLastMatch": right after the last existing `name::` line, else end of body.
// - "end": always at the end of the body (after the last content, after a trailing
//   closed code fence), never inside frontmatter or an ordinary code block.
//   Admonition `ad-*` fences are readable metadata containers, not code examples.
export type InlineFieldInsertLocation = "afterLastMatch" | "end";
// `start`/`end` are the field's span in the line; `sepEnd` is the offset just
// after `::`; `valueEnd` is where the value content ends (the closing bracket
// for a bracketed field, or end-of-line for a full-line field). The latter two
// let the value be rewritten in place without disturbing the key or wrapper.
type InlineField = {key: string, value: string, start: number, end: number, sepEnd: number, valueEnd: number};
type InlineFieldReplacement = {key: string, value: string};
type ContentLine = {text: string, start: number, end: number, nextStart: number};
type InlineContentLine = ContentLine & {
    index: number,
    inFrontmatter: boolean,
    fenceBoundary: "open" | "close" | null,
    readable: boolean,
};
type LegacyFrontmatterPosition = {
    start: {line: number, col: number, offset: number},
    end: {line: number, col: number, offset: number},
};

// Dataview wraps inline fields in either square brackets or parentheses.
const INLINE_FIELD_WRAPPERS: Readonly<Record<string, string>> = Object.freeze({"[": "]", "(": ")"});

// Leading whitespace, blockquote/callout markers (`>`), and at most one list
// marker (`-`, `*`, `+`, `1.`/`1)`) precede the key of a "full-line" inline
// field. Stripping them lets `> - key:: value` resolve to the key `key`.
// A marker is only stripped when it is followed by whitespace, so the key it
// guards stays preceded by whitespace in the source - which is what the write
// path needs to re-locate it. `>foo::` therefore keeps its `>` rather than
// becoming an un-writable `foo`.
const FULL_LINE_PREFIX = /^\s*(?:>\s+)*(?:[-*+]\s+|\d+[.)]\s+)?/;

// Opening fences for code blocks (``` or ~~~), optionally indented up to three
// spaces. Inline fields inside ordinary code blocks are examples, not metadata.
// Admonition uses `ad-*` fences as rendered Markdown containers, so their
// contents remain readable to preserve MetaEdit's established integration.
const CODE_FENCE = /^\s{0,3}(`{3,}|~{3,})/;

type OpenFence = {char: string, len: number, readable: boolean};
type FenceLine = {char: string, len: number, bare: boolean, infoString: string};

// A potential fence line: the run's character, its length, and whether the run is
// followed only by whitespace. A closing fence must be "bare" (no info string);
// an opening fence may carry an info string (e.g. ```dataview).
function matchFenceLine(line: string): FenceLine | null {
    const match = line.match(CODE_FENCE);
    if (!match) return null;
    const run = match[1];
    const infoString = line.slice(match[0].length).trim();
    return {char: run[0], len: run.length, bare: infoString === "", infoString};
}

// Advance fenced-code state by one line. A block closes only on a run of the SAME
// character at least as long as the opener, followed by whitespace. Readable
// Admonition containers may hold shorter or differently-delimited nested fences;
// those temporarily hide their code examples until their own closing marker.
function nextFenceState(openFences: readonly OpenFence[], line: string): {open: readonly OpenFence[], boundary: "open" | "close" | null} {
    const fence = matchFenceLine(line);
    if (!fence) return {open: openFences, boundary: null};

    const openFence = openFences[openFences.length - 1];
    if (!openFence) {
        return {
            open: [{char: fence.char, len: fence.len, readable: fence.infoString.startsWith("ad-")}],
            boundary: "open",
        };
    }
    if (fence.char === openFence.char && fence.len >= openFence.len && fence.bare) {
        return {open: openFences.slice(0, -1), boundary: "close"};
    }

    // An ordinary code fence treats every non-closing fence marker as code. A
    // readable Admonition instead parses its Markdown body, where a shorter
    // same-character fence (or any differently-delimited fence) may nest.
    const canOpenNestedFence = openFence.readable &&
        (fence.char !== openFence.char || fence.len < openFence.len);
    if (canOpenNestedFence) {
        return {
            open: [...openFences, {
                char: fence.char,
                len: fence.len,
                readable: fence.infoString.startsWith("ad-"),
            }],
            boundary: "open",
        };
    }

    return {open: openFences, boundary: null};
}

export default class MetaEditParser {
    private app: App;

    constructor(app: App) {
        this.app = app;
    }

    public async getTagsForFile(file: TFile): Promise<Property[]> {
        const cache = this.app.metadataCache.getFileCache(file);
        if (!cache) return [];
        const tags = cache.tags;
        if (!tags) return [];

        // Carry each occurrence's document-offset span so the write path can
        // rewrite that exact token (incl. mid-line and duplicate tags) without
        // touching the rest of the line.
        return tags.map(tag => ({
            key: tag.tag,
            content: tag.tag,
            type: MetaType.Tag,
            position: {start: tag.position.start.offset, end: tag.position.end.offset, line: tag.position.start.line},
        }));
    }

    public async parseFrontmatter(file: TFile): Promise<Property[]> {
        const frontmatter = await this.parseFrontmatterObject(file);
        if (!frontmatter) return [];

        return this.objectToYamlProperties(frontmatter);
    }

    public parseFrontmatterCache(fileCache: CachedMetadata | null | undefined): Property[] {
        const frontmatter = fileCache?.frontmatter;
        if (!frontmatter) return [];

        return this.objectToYamlProperties(frontmatter, true);
    }

    public async parseFrontmatterObject(file: TFile): Promise<Record<string, unknown> | null> {
        const fileCache = this.app.metadataCache.getFileCache(file);
        const filecontent = await this.app.vault.cachedRead(file);
        const parsedYaml = this.parseFrontmatterContent(filecontent);
        if (this.isFrontmatterObject(parsedYaml)) return parsedYaml;

        const frontmatter = fileCache?.frontmatter;
        if (this.isFrontmatterObject(frontmatter)) return this.omitInternalFrontmatterPosition(frontmatter);

        return null;
    }

    private isFrontmatterObject(value: unknown): value is Record<string, unknown> {
        return isPlainYamlObject(value);
    }

    private omitInternalFrontmatterPosition(frontmatter: Record<string, unknown>): Record<string, unknown> {
        if (!this.isFrontmatterPosition(frontmatter.position)) return frontmatter;

        const cleaned = {...frontmatter};
        delete cleaned.position;
        return cleaned;
    }

    private isFrontmatterPosition(position: unknown): position is LegacyFrontmatterPosition {
        if (!position || typeof position !== "object") return false;

        const candidate = position as Partial<LegacyFrontmatterPosition>;
        return this.isPosition(candidate.start) && this.isPosition(candidate.end);
    }

    private isPosition(position: unknown): position is LegacyFrontmatterPosition["start"] {
        if (!position || typeof position !== "object") return false;

        const candidate = position as Partial<LegacyFrontmatterPosition["start"]>;
        return typeof candidate.line === "number" &&
            typeof candidate.col === "number" &&
            typeof candidate.offset === "number";
    }

    private objectToYamlProperties(parsedYaml: unknown, omitInternalPosition: boolean = false): Property[] {
        // Frontmatter is only meaningful as a mapping. Malformed YAML (a bare
        // scalar, a top-level sequence, null) must not be walked with `for..in`,
        // which would surface array/string indices like `0:value` (#85).
        if (!this.isFrontmatterObject(parsedYaml)) return [];

        const rootProperties: Property[] = [];
        const nestedProperties: Property[] = [];

        for (const key in parsedYaml as Record<string, unknown>) {
            const value = (parsedYaml as Record<string, unknown>)[key];
            if (omitInternalPosition && key === "position" && this.isFrontmatterPosition(value)) continue;

            rootProperties.push({key, content: value, type: MetaType.YAML});
            this.collectNestedYamlProperties(value, [key], nestedProperties);
        }

        return [...rootProperties, ...nestedProperties];
    }

    private collectNestedYamlProperties(value: unknown, path: YamlPath, properties: Property[]): void {
        if (isYamlScalarLeaf(value)) {
            if (path.length > 1 && typeof path[path.length - 1] !== "number") {
                const rootKey = String(path[0]);
                properties.push({
                    key: formatYamlPath(path),
                    content: value,
                    type: MetaType.YAML,
                    path: [...path],
                    rootKey,
                    isNested: true,
                    isVirtual: true,
                });
            }
            return;
        }

        if (Array.isArray(value)) {
            value.forEach((item, idx) => this.collectNestedYamlProperties(item, [...path, idx], properties));
            return;
        }

        if (isPlainYamlObject(value)) {
            for (const key in value) {
                this.collectNestedYamlProperties(value[key], [...path, key], properties);
            }
        }
    }

    public async parseInlineFields(file: TFile): Promise<Property[]> {
        const content = await this.app.vault.cachedRead(file);
        return this.parseInlineContent(content);
    }

    /**
     * Extract inline `key:: value` fields from raw note content.
     *
     * Mirrors Dataview's two-mode model: bracketed fields (`[k:: v]` / `(k:: v)`)
     * take precedence over a single "full-line" field, and a line yields one or
     * the other - never both. Keys are returned clean (without leading list or
     * blockquote markers) so callers can match and round-trip them; the
     * full-line key is otherwise kept verbatim so odd-but-real keys like
     * `progress (%)` survive a read/write cycle.
     */
    public parseInlineContent(content: string): Property[] {
		return Array.from(this.inlineOccurrences(content), ({line, field}) => ({
			key: field.key, content: field.value, type: MetaType.Dataview,
			position: {start: line.start + field.start, end: line.start + field.end, line: line.index},
		}));
	}

	private *inlineOccurrences(content: string) {
		for (const line of this.walkInlineContentLines(content)) {
			if (!line.readable || !line.text.includes("::")) continue;
			for (const field of this.parseLineFields(line.text)) yield {line, field};
		}
	}

	/** Reparse the selection against the bytes being edited, including fence state. */
	public removeInlineField(content: string, selected: Property): string | null {
		const pos = selected.position;
		if (!pos) return null;
		for (const {line, field} of this.inlineOccurrences(content)) {
			if (line.index !== pos.line || line.start + field.start !== pos.start ||
				line.start + field.end !== pos.end || field.key !== selected.key || field.value !== selected.content) continue;

			const before = line.text.slice(0, field.start);
			const after = line.text.slice(field.end);
			if (field.end === field.valueEnd || (!before.trim() && !after.trim())) {
				// Take the line's own newline, or the preceding one for an unterminated last line.
				const head = content.slice(0, line.start);
				return line.nextStart === line.end ? head.replace(/\r?\n$/, "") : head + content.slice(line.nextStart);
			}

			const joinSpace = before.endsWith(" ") && after.startsWith(" ");
			return content.slice(0, pos.start) + content.slice(pos.end + (joinSpace ? 1 : 0));
		}
		return null;
	}

	/** Transforms must agree with processFrontMatter on the header boundary and never use cached YAML. */
	public readTransformFrontmatter(content: string): {frontmatter: Record<string, unknown>, bodyStart: number} {
		const info = this.getFrontmatterInfo(content);
		if (!info) return {frontmatter: {}, bodyStart: 0};
		if (content.startsWith("...", info.to)) throw new Error("Change the YAML closing delimiter to --- first.");
		const frontmatter = parseYaml(info.frontmatter) ?? {};
		if (!isPlainYamlObject(frontmatter)) throw new Error("Expected a YAML mapping.");
		return {frontmatter, bodyStart: info.contentStart};
	}

    private parseFrontmatterContent(content: string): unknown | null {
        const frontmatterInfo = this.getFrontmatterInfo(content);
        if (!frontmatterInfo?.exists) return null;

        // Malformed YAML must not abort the whole note's metadata parse: treat it
        // as non-parseable so parseFrontmatter falls back (to the cache, then to
        // an empty result) and inline/tag parsing still runs. Mirrors the bulk
        // preflight's BulkMetadataEditor.readLiveFrontmatter.
        try {
            return parseYaml(frontmatterInfo.frontmatter);
        } catch {
            return null;
        }
    }

    private getFrontmatterInfo(content: string): FrontMatterInfo | null {
        const info = getFrontMatterInfo(content);
        const legacyDotInfo = this.getLegacyDotCloseFrontmatterInfo(content);
        if (legacyDotInfo && (!info.exists || legacyDotInfo.contentStart < info.contentStart))
            return legacyDotInfo;

        if (info.exists) return info;

        return null;
    }

    private getLegacyDotCloseFrontmatterInfo(content: string): FrontMatterInfo | null {
        const lines = this.splitContentLines(content);
        if (!/^---\s*$/.test(lines[0]?.text ?? "")) return null;

        for (let i = 1; i < lines.length; i++) {
            if (!/^\.\.\.\s*$/.test(lines[i].text)) continue;

            const from = lines[0].nextStart;
            const to = lines[i].start;
            return {
                exists: true,
                frontmatter: content.slice(from, to),
                from,
                to,
                contentStart: lines[i].nextStart,
            };
        }

        return null;
    }

    private splitContentLines(content: string): ContentLine[] {
        const textLines = content.split(/\r?\n/);
        const lines: ContentLine[] = [];
        let offset = 0;

        for (let i = 0; i < textLines.length; i++) {
            const text = textLines[i];
            const start = offset;
            const end = start + text.length;
            let nextStart = end;

            if (i < textLines.length - 1) {
                nextStart += content.startsWith("\r\n", end) ? 2 : 1;
            }

            lines.push({text, start, end, nextStart});
            offset = nextStart;
        }

        return lines;
    }

    private *walkInlineContentLines(content: string): IterableIterator<InlineContentLine> {
        const lines = this.splitContentLines(content);
        const frontmatterInfo = this.getFrontmatterInfo(content);
        let openFences: readonly OpenFence[] = [];

        for (let index = 0; index < lines.length; index++) {
            const line = lines[index];
            const inFrontmatter = frontmatterInfo?.exists === true && line.start < frontmatterInfo.contentStart;

            if (inFrontmatter) {
                yield {...line, index, inFrontmatter, fenceBoundary: null, readable: false};
                continue;
            }

            const {open, boundary} = nextFenceState(openFences, line.text);
            openFences = open;

            yield {
                ...line,
                index,
                inFrontmatter: false,
                fenceBoundary: boundary,
                readable: boundary === null && openFences.every(fence => fence.readable),
            };
        }
    }

    private parseLineFields(line: string): InlineField[] {
        const bracketed = this.extractBracketedFields(line);
        if (bracketed.length > 0) return bracketed;

        const fullLine = this.extractFullLineField(line);
        return fullLine ? [fullLine] : [];
    }

    private extractBracketedFields(line: string): InlineField[] {
        const fields: InlineField[] = [];

        for (const open of Object.keys(INLINE_FIELD_WRAPPERS)) {
            let idx = line.indexOf(open);
            while (idx >= 0) {
                const field = this.findBracketedField(line, idx);
                if (!field) {
                    idx = line.indexOf(open, idx + 1);
                    continue;
                }
                fields.push(field);
                idx = line.indexOf(open, field.end);
            }
        }

        fields.sort((a, b) => a.start - b.start);

        // Drop fields that overlap an already-kept one (e.g. a `(` field nested
        // inside a `[` field), keeping the earliest.
        const kept: InlineField[] = [];
        for (const field of fields) {
            if (kept.length === 0 || kept[kept.length - 1].end <= field.start) {
                kept.push(field);
            }
        }
        return kept;
    }

    private findBracketedField(line: string, start: number): InlineField | null {
        const open = line[start];
        const close = INLINE_FIELD_WRAPPERS[open];

        const sep = line.indexOf("::", start + 1);
        if (sep < 0) return null;

        const key = line.substring(start + 1, sep).trim();
        // A wrapper character inside the key means this open bracket is not the
        // real start of the field (e.g. the outer `[` of `[[my-key:: value]]`).
        if (!key || /[[\]()]/.test(key)) return null;

        const closing = this.findClosingBracket(line, sep + 2, open, close);
        if (!closing) return null;

        // closing.end points just past the close bracket, so the value content
        // ends one character earlier (at the close bracket itself).
        return {key, value: closing.value, start, end: closing.end, sepEnd: sep + 2, valueEnd: closing.end - 1};
    }

    private findClosingBracket(line: string, start: number, open: string, close: string): {value: string, end: number} | null {
        // Only bracket nesting matters; `\` is treated as an ordinary character.
        // Honouring it as an escape would let a value ending in a backslash
        // (e.g. a Windows path `C:\`) swallow its own closing bracket and drop
        // the whole field.
        let nesting = 0;

        for (let i = start; i < line.length; i++) {
            const char = line[i];

            if (char === open) {
                nesting++;
            } else if (char === close) {
                if (nesting === 0) {
                    return {value: line.substring(start, i).trim(), end: i + 1};
                }
                nesting--;
            }
        }

        return null;
    }

    private extractFullLineField(line: string): InlineField | null {
        const lineEnd = line.endsWith("\r") ? line.length - 1 : line.length;
        const prefix = line.match(FULL_LINE_PREFIX)?.[0] ?? "";
        const body = line.slice(prefix.length, lineEnd);

        const sep = body.indexOf("::");
        if (sep < 0) return null;

        const key = body.substring(0, sep).trim();
        if (!key) return null;

        const value = body.substring(sep + 2).trim();
        // A full-line field has no wrapper: its value runs to end of line.
        const sepEnd = prefix.length + sep + 2;
        return {key, value, start: prefix.length, end: lineEnd, sepEnd, valueEnd: lineEnd};
    }

    /**
     * Rewrite the value of every inline field named `key` on a single line,
     * leaving the key, surrounding text, and any `[...]`/`(...)` wrapper intact.
     *
     * This is the write-side counterpart to {@link parseInlineContent}: because
     * it reuses the same field boundaries, a full-line value (which may itself
     * contain `]`/`)`, e.g. `ref:: [[Note]]`) is replaced up to end-of-line and a
     * bracketed value only up to its matching close bracket - so updates no
     * longer append a stray closing bracket. Returns the line unchanged when no
     * field matches.
     */
    public replaceInlineFieldValue(line: string, key: string, newValue: string): string {
        const matches = this.parseLineFields(line).filter(field => field.key === key);
        if (matches.length === 0) return line;

        // Splice right-to-left so each field's offsets stay valid as we rewrite.
        let result = line;
        for (let i = matches.length - 1; i >= 0; i--) {
            const field = matches[i];
            result = result.slice(0, field.sepEnd) + " " + newValue + result.slice(field.valueEnd);
        }
        return result;
    }

    /**
     * Rewrite inline field values in raw note content using the same readable-line
     * boundary as {@link parseInlineContent}. Only the changed line spans are
     * replaced; all untouched bytes, including mixed CRLF/LF line endings, are
     * preserved exactly.
     */
    public replaceInlineFieldValuesInContent(content: string, replacements: ReadonlyArray<InlineFieldReplacement>): string {
        const activeReplacements = replacements.filter(({key}) => key.length > 0);
        if (activeReplacements.length === 0) return content;

        let result = "";
        let cursor = 0;

        for (const line of this.walkInlineContentLines(content)) {
            if (!line.readable) continue;
            if (!line.text.includes("::")) continue;

            let updatedLine = line.text;
            for (const {key, value} of activeReplacements) {
                updatedLine = this.replaceInlineFieldValue(updatedLine, key, value);
            }

            if (updatedLine === line.text) continue;

            result += content.slice(cursor, line.start) + updatedLine;
            cursor = line.end;
        }

        if (cursor === 0) return content;

        return result + content.slice(cursor);
    }

	public insertInlineField(content: string, key: string, value: string, location: InlineFieldInsertLocation): string {
		const index = this.computeInlineInsertIndex(content, key, location);
		const line = this.splitContentLines(content)[index];
		const newline = content.includes("\r\n") ? "\r\n" : "\n";
		const field = `${key}:: ${value}`;
		if (!line) return content + newline + field;
		return content.slice(0, line.start) + field + newline + content.slice(line.start);
	}

    /**
     * Compute the line index at which to splice a new `name:: value` inline field.
     *
     * This is the write-placement counterpart to {@link parseInlineContent}: it walks
     * the content with the SAME frontmatter, fenced-code, and inline-field detection so
     * the insertion point is always consistent with what MetaEdit reads as a field. The
     * returned index is into `content.split(/\r?\n/)` (the same split
     * {@link splitContentLines} performs), so a caller can splice directly.
     *
     * Guarantees: the index is never inside YAML frontmatter or an ordinary fenced
     * code block. Admonition `ad-*` fences remain valid metadata regions.
     * - "afterLastMatch": just after the last body line that declares `name` (full-line
     *   or bracketed), falling back to "end" when there is no such field.
     * - "end": just after the last body content line or trailing closing code fence.
     * When the note has no body content (empty or frontmatter-only), the field is placed
     * at the start of the body, or at the very end when the whole file is frontmatter.
     */
    public computeInlineInsertIndex(content: string, name: string, location: InlineFieldInsertLocation = "afterLastMatch"): number {
        let lastMatchIdx = -1;   // last body line that declares `name`
        let lastAnchorIdx = -1;  // last line we may insert AFTER (body content or a closing fence)
        let firstBodyIdx = -1;   // first line at/after the frontmatter block
        let lineCount = 0;

        for (const line of this.walkInlineContentLines(content)) {
            lineCount = line.index + 1;

            // Inside the YAML frontmatter block - never a valid target (mirrors parseInlineContent).
            if (line.inFrontmatter) continue;
            if (firstBodyIdx === -1) firstBodyIdx = line.index;

            // An opening marker is not a valid anchor (inserting after it lands inside the fence);
            // a closing marker is (inserting after it is outside the fence).
            if (line.fenceBoundary === "open") continue;
            if (line.fenceBoundary === "close") {
                lastAnchorIdx = line.index;
                continue;
            }
            if (!line.readable) continue; // ordinary fence interior - never a target

            if (line.text.trim() !== "") lastAnchorIdx = line.index;
            if (line.text.includes("::") && this.parseLineFields(line.text).some(field => field.key === name)) {
                lastMatchIdx = line.index;
            }
        }

        if (location === "afterLastMatch" && lastMatchIdx !== -1) return lastMatchIdx + 1;
        if (lastAnchorIdx !== -1) return lastAnchorIdx + 1;
        return firstBodyIdx !== -1 ? firstBodyIdx : lineCount;
    }

}
