import {describe, expect, it, vi} from "vitest";
import * as obsidian from "obsidian";
import {createTFile} from "../tests/obsidian-stub";
import MetaEditParser from "./parser";
import {MetaType} from "./Types/metaType";

const createParser = (cache: unknown, content: string): MetaEditParser => {
    const app = {
        metadataCache: {
            getFileCache: vi.fn().mockReturnValue(cache),
        },
        vault: {
            cachedRead: vi.fn().mockResolvedValue(content),
        },
    };

    return new MetaEditParser(app as any);
};

// Inline parsing is pure: drive it directly with a string so the many edge
// cases read clearly.
const parseInline = (content: string): Array<{key: string, content: unknown}> =>
    new MetaEditParser({} as any)
        .parseInlineContent(content)
        .map(({key, content: value}) => ({key, content: value}));

const replaceInline = (line: string, key: string, value: string): string =>
    new MetaEditParser({} as any).replaceInlineFieldValue(line, key, value);

describe("MetaEditParser frontmatter parsing", () => {
    it("reads frontmatter from live file content when cache positions are stale", async () => {
        const file = createTFile("legacy.md");
        const parser = createParser(
            {
                frontmatter: {
                    position: {
                        start: {line: 0, col: 0, offset: 0},
                        end: {line: 2, col: 3, offset: 18},
                    },
                },
            },
            "---\nstatus: live\n---\nBody\n",
        );

        await expect(parser.parseFrontmatter(file)).resolves.toEqual([
            {key: "status", content: "live", type: MetaType.YAML},
        ]);
    });

    // #94/#31: a YAML list must read back as a real array (not a joined string),
    // so the edit/write path can keep it a native list. Exercises the live
    // getFrontMatterInfo + parseYaml read path (the cache-fallback path is
    // covered below).
    it("reads a YAML array via the live frontmatter path as a real array", async () => {
        const file = createTFile("tags-list.md");
        const parser = createParser(
            {
                frontmatter: {tags: ["state/inprogress", "course/x"]},
                frontmatterPosition: {
                    start: {line: 0, col: 0, offset: 0},
                    end: {line: 2, col: 3, offset: 0},
                },
            },
            "---\ntags: [state/inprogress, course/x]\n---\nbody\n",
        );

        const props = await parser.parseFrontmatter(file);
        expect(props).toEqual([
            {key: "tags", content: ["state/inprogress", "course/x"], type: MetaType.YAML},
        ]);
        expect(Array.isArray(props[0].content)).toBe(true);
    });

    it("reads frontmatter with CRLF line endings", async () => {
        const file = createTFile("crlf-frontmatter.md");
        const parser = createParser(null, "---\r\nstatus: draft\r\n---\r\nfoo:: bar\r\n");

        await expect(parser.parseFrontmatter(file)).resolves.toEqual([
            {key: "status", content: "draft", type: MetaType.YAML},
        ]);
        await expect(parser.parseInlineFields(file)).resolves.toEqual([
            {key: "foo", content: "bar", type: MetaType.Dataview, position: {start: 25, end: 34, line: 3}},
        ]);
    });

    it("keeps the legacy dot frontmatter closer compatible", async () => {
        const file = createTFile("dot-frontmatter.md");
        const parser = createParser(null, "---\nstatus: draft\n...\nfoo:: bar\n");

        await expect(parser.parseFrontmatter(file)).resolves.toEqual([
            {key: "status", content: "draft", type: MetaType.YAML},
        ]);
        await expect(parser.parseInlineFields(file)).resolves.toEqual([
            {key: "foo", content: "bar", type: MetaType.Dataview, position: {start: 22, end: 31, line: 3}},
        ]);
    });

    it("prefers a legacy dot frontmatter closer before a later thematic break", async () => {
        const file = createTFile("dot-frontmatter-later-break.md");
        const parser = createParser(null, "---\nstatus: draft\n...\nfoo:: bar\n---\nbar:: baz\n");

        await expect(parser.parseFrontmatter(file)).resolves.toEqual([
            {key: "status", content: "draft", type: MetaType.YAML},
        ]);
        await expect(parser.parseInlineFields(file)).resolves.toEqual([
            {key: "foo", content: "bar", type: MetaType.Dataview, position: {start: 22, end: 31, line: 3}},
            {key: "bar", content: "baz", type: MetaType.Dataview, position: {start: 36, end: 45, line: 5}},
        ]);
    });

    it("falls back to cached frontmatter entries when no position metadata exists", async () => {
        const file = createTFile("cache-only.md");
        const parser = createParser(
            {
                frontmatter: {
                    status: "cached",
                    tags: ["a", "b"],
                },
            },
            "",
        );

        await expect(parser.parseFrontmatter(file)).resolves.toEqual([
            {key: "status", content: "cached", type: MetaType.YAML},
            {key: "tags", content: ["a", "b"], type: MetaType.YAML},
        ]);
    });

    it("reads live frontmatter content when the metadata cache has not populated yet", async () => {
        const file = createTFile("live-only.md");
        const parser = createParser(null, "---\nstatus: draft\n---\nBody\n");

        await expect(parser.parseFrontmatter(file)).resolves.toEqual([
            {key: "status", content: "draft", type: MetaType.YAML},
        ]);
    });

    it("keeps root YAML rows and adds virtual nested scalar leaf rows", async () => {
        const file = createTFile("nested.md");
        const parser = createParser(
            {
                frontmatter: {
                    metadata: {description: "old"},
                    attributes: {one: "something", two: 12345},
                    contributors: [
                        {name: "Ada", role: "Writer"},
                        {name: "Bob", role: "Editor"},
                    ],
                    tags: ["alpha", "beta"],
                },
            },
            "",
        );

        await expect(parser.parseFrontmatter(file)).resolves.toEqual([
            {key: "metadata", content: {description: "old"}, type: MetaType.YAML},
            {key: "attributes", content: {one: "something", two: 12345}, type: MetaType.YAML},
            {
                key: "contributors",
                content: [
                    {name: "Ada", role: "Writer"},
                    {name: "Bob", role: "Editor"},
                ],
                type: MetaType.YAML,
            },
            {key: "tags", content: ["alpha", "beta"], type: MetaType.YAML},
            {
                key: "metadata.description",
                content: "old",
                type: MetaType.YAML,
                path: ["metadata", "description"],
                rootKey: "metadata",
                isNested: true,
                isVirtual: true,
            },
            {
                key: "attributes.one",
                content: "something",
                type: MetaType.YAML,
                path: ["attributes", "one"],
                rootKey: "attributes",
                isNested: true,
                isVirtual: true,
            },
            {
                key: "attributes.two",
                content: 12345,
                type: MetaType.YAML,
                path: ["attributes", "two"],
                rootKey: "attributes",
                isNested: true,
                isVirtual: true,
            },
            {
                key: "contributors[0].name",
                content: "Ada",
                type: MetaType.YAML,
                path: ["contributors", 0, "name"],
                rootKey: "contributors",
                isNested: true,
                isVirtual: true,
            },
            {
                key: "contributors[0].role",
                content: "Writer",
                type: MetaType.YAML,
                path: ["contributors", 0, "role"],
                rootKey: "contributors",
                isNested: true,
                isVirtual: true,
            },
            {
                key: "contributors[1].name",
                content: "Bob",
                type: MetaType.YAML,
                path: ["contributors", 1, "name"],
                rootKey: "contributors",
                isNested: true,
                isVirtual: true,
            },
            {
                key: "contributors[1].role",
                content: "Editor",
                type: MetaType.YAML,
                path: ["contributors", 1, "role"],
                rootKey: "contributors",
                isNested: true,
                isVirtual: true,
            },
        ]);
    });

    // #85: `tags:value` (and other non-mapping frontmatter) must not be walked
    // with `for..in`, which would surface string/array indices like `0:value`.
    it("ignores non-mapping frontmatter instead of emitting index keys (#85)", async () => {
        const stringFm = createParser({frontmatter: "tags:someValue"}, "");
        await expect(stringFm.parseFrontmatter(createTFile("string-fm.md"))).resolves.toEqual([]);

        const arrayFm = createParser({frontmatter: ["item1", "item2"]}, "");
        await expect(arrayFm.parseFrontmatter(createTFile("array-fm.md"))).resolves.toEqual([]);
    });

    // #130 follow-up: a note opening with `---` but holding malformed YAML gives
    // Obsidian no usable frontmatter cache, so the live-parse path is hit. When
    // `parseYaml` throws there, the parser must swallow it (like the bulk
    // preflight) instead of aborting the whole note's metadata parse. The shared
    // obsidian stub's parseYaml is permissive and never throws, so the real
    // runtime's throw is simulated here to exercise the catch.
    it("tolerates malformed YAML frontmatter instead of throwing", async () => {
        const spy = vi.spyOn(obsidian, "parseYaml").mockImplementation(() => {
            throw new Error("Nested mappings are not allowed in compact mappings");
        });
        try {
            const parser = createParser(null, "---\nstatus: : :\n---\nfoo:: bar\n");
            await expect(parser.parseFrontmatter(createTFile("malformed-fm.md"))).resolves.toEqual([]);
            expect(spy).toHaveBeenCalled();
        } finally {
            spy.mockRestore();
        }
    });

    // The catch returns null (non-parseable) rather than [] so the existing cache
    // fallback still runs: if the live text is momentarily unparseable mid-edit
    // but Obsidian's cache holds the prior valid frontmatter, surface that instead
    // of dropping the metadata entirely.
    it("falls back to cached frontmatter when the live parse throws", async () => {
        const spy = vi.spyOn(obsidian, "parseYaml").mockImplementation(() => {
            throw new Error("bad yaml");
        });
        try {
            const parser = createParser(
                {frontmatter: {status: "cached"}},
                "---\nstatus: : :\n---\nfoo:: bar\n",
            );
            await expect(parser.parseFrontmatter(createTFile("malformed-with-cache.md"))).resolves.toEqual([
                {key: "status", content: "cached", type: MetaType.YAML},
            ]);
        } finally {
            spy.mockRestore();
        }
    });

    // The whole point of tolerating bad frontmatter: inline metadata after it must
    // still surface rather than being lost to the aborted parse. Inline parsing
    // never calls parseYaml, so the permissive stub is sufficient here.
    it("still surfaces inline fields when the frontmatter is malformed", async () => {
        const parser = createParser(null, "---\nstatus: : :\n---\nfoo:: bar\n");
        await expect(parser.parseInlineFields(createTFile("malformed-fm.md"))).resolves.toEqual([
            {key: "foo", content: "bar", type: MetaType.Dataview, position: {start: 20, end: 29, line: 3}},
        ]);
    });

    it("still surfaces inline fields when the malformed frontmatter uses CRLF", async () => {
        const parser = createParser(null, "---\r\nstatus: : :\r\n---\r\nfoo:: bar\r\n");
        await expect(parser.parseInlineFields(createTFile("malformed-crlf.md"))).resolves.toEqual([
            {key: "foo", content: "bar", type: MetaType.Dataview, position: {start: 23, end: 32, line: 3}},
        ]);
    });
});

describe("MetaEditParser inline field parsing", () => {
    it("parses exact inline keys that contain regex metacharacters", async () => {
        const file = createTFile("inline.md");
        const parser = createParser(
            {},
            "progress (%):: old\n[[my-key:: value]]\n(status:: complete)\n",
        );

        await expect(parser.parseInlineFields(file)).resolves.toEqual([
            {key: "progress (%)", content: "old", type: MetaType.Dataview, position: {start: 0, end: 18, line: 0}},
            {key: "my-key", content: "value", type: MetaType.Dataview, position: {start: 20, end: 36, line: 1}},
            {key: "status", content: "complete", type: MetaType.Dataview, position: {start: 38, end: 57, line: 2}},
        ]);
    });

    it("keeps dotted inline keys as exact Dataview keys, not YAML paths", () => {
        expect(new MetaEditParser({} as any).parseInlineContent("author.name:: inline old")).toEqual([
            {key: "author.name", content: "inline old", type: MetaType.Dataview, position: {start: 0, end: 24, line: 0}},
        ]);
    });

    it("reads keys behind blockquote and list markers (#78)", () => {
        expect(parseInline("> - bqListKey:: bqListVal")).toEqual([{key: "bqListKey", content: "bqListVal"}]);
        expect(parseInline("> quoteKey:: quoteVal")).toEqual([{key: "quoteKey", content: "quoteVal"}]);
        expect(parseInline("- listKey:: listVal")).toEqual([{key: "listKey", content: "listVal"}]);
        expect(parseInline("* starKey:: v")).toEqual([{key: "starKey", content: "v"}]);
        expect(parseInline("+ plusKey:: v")).toEqual([{key: "plusKey", content: "v"}]);
        expect(parseInline("1. orderedKey:: v")).toEqual([{key: "orderedKey", content: "v"}]);
        expect(parseInline("> > - nestedKey:: v")).toEqual([{key: "nestedKey", content: "v"}]);
        expect(parseInline("    - indentedKey:: v")).toEqual([{key: "indentedKey", content: "v"}]);
    });

    it("strips wrapping brackets/parens from keys and values (#84)", () => {
        expect(parseInline("- (parenKey:: parenVal)")).toEqual([{key: "parenKey", content: "parenVal"}]);
        expect(parseInline("(bareParenKey:: bareParenVal)")).toEqual([{key: "bareParenKey", content: "bareParenVal"}]);
        expect(parseInline("[brackKey:: brackVal]")).toEqual([{key: "brackKey", content: "brackVal"}]);
        // Value must not keep a trailing wrapper paren.
        expect(parseInline("- (someKey:: Something to do)")).toEqual([{key: "someKey", content: "Something to do"}]);
    });

    it("extracts every bracketed field from a table row (#84)", () => {
        expect(parseInline("| (task:: do a thing) | (result:: None) |")).toEqual([
            {key: "task", content: "do a thing"},
            {key: "result", content: "None"},
        ]);
    });

    it("keeps a verbatim full-line key so round keys survive a write cycle", () => {
        expect(parseInline("progress (%):: 50")).toEqual([{key: "progress (%)", content: "50"}]);
        expect(parseInline("plainKey:: plainVal")).toEqual([{key: "plainKey", content: "plainVal"}]);
    });

    it("lets bracketed fields win over a full-line read on the same line", () => {
        // The first `::` sits inside `(task:: ...)`, so there is no garbage
        // `| (task` full-line key.
        expect(parseInline("text (task:: t) more")).toEqual([{key: "task", content: "t"}]);
    });

    it("handles values containing colons, links, and balanced brackets", () => {
        expect(parseInline("url:: https://example.com/a::b")).toEqual([{key: "url", content: "https://example.com/a::b"}]);
        expect(parseInline("note:: see foo (bar) baz")).toEqual([{key: "note", content: "see foo (bar) baz"}]);
        expect(parseInline("(ref:: [[Some Note]])")).toEqual([{key: "ref", content: "[[Some Note]]"}]);
    });

    it("supports unicode and emoji keys", () => {
        expect(parseInline("café:: oui")).toEqual([{key: "café", content: "oui"}]);
        expect(parseInline("уровень:: высокий")).toEqual([{key: "уровень", content: "высокий"}]);
    });

    it("keeps empty values", () => {
        expect(parseInline("emptyKey::")).toEqual([{key: "emptyKey", content: ""}]);
        expect(parseInline("(emptyKey::)")).toEqual([{key: "emptyKey", content: ""}]);
    });

    it("ignores lines without inline fields", () => {
        expect(parseInline("Just a sentence with a : single colon.")).toEqual([]);
        expect(parseInline("# Heading")).toEqual([]);
        expect(parseInline("| --- | --- |")).toEqual([]);
        expect(parseInline("[[A Wikilink]] and (parentheses)")).toEqual([]);
    });

    it("does not read fields inside fenced code blocks", () => {
        const content = [
            "real:: yes",
            "```js",
            "const fake = 'fake:: no';",
            "```",
            "real2:: yes",
            "~~~",
            "tilde:: no",
            "~~~",
            "real3:: yes",
        ].join("\n");
        expect(parseInline(content)).toEqual([
            {key: "real", content: "yes"},
            {key: "real2", content: "yes"},
            {key: "real3", content: "yes"},
        ]);
    });

    it("reads fields inside Admonition fences while keeping ordinary code fences hidden (#188)", () => {
        const content = [
            "outside:: yes",
            "```ad-note",
            "title: Metadata",
            "insideNote:: visible",
            "```",
            "~~~ad-warning",
            "insideWarning:: visible",
            "~~~",
            "```js",
            "insideJs:: hidden",
            "```",
        ].join("\n");

        expect(parseInline(content)).toEqual([
            {key: "outside", content: "yes"},
            {key: "insideNote", content: "visible"},
            {key: "insideWarning", content: "visible"},
        ]);
    });

    it("keeps code fences nested inside an Admonition hidden (#188)", () => {
        const content = [
            "````ad-note",
            "before:: visible",
            "```js",
            "insideJs:: hidden",
            "```",
            "after:: visible",
            "````",
        ].join("\n");

        expect(parseInline(content)).toEqual([
            {key: "before", content: "visible"},
            {key: "after", content: "visible"},
        ]);
    });

    it("keeps a shorter inner fence from closing a longer outer fence", () => {
        const content = [
            "real:: yes",
            "````md",
            "```dataview",
            "fake:: no",
            "```",
            "````",
            "real2:: yes",
        ].join("\n");
        // The inner ``` is shorter than the ```` opener, so it does not close the outer
        // block; `fake:: no` stays an example, not metadata.
        expect(parseInline(content)).toEqual([
            {key: "real", content: "yes"},
            {key: "real2", content: "yes"},
        ]);
    });

    it("does not read fields inside the YAML frontmatter block", () => {
        const content = ["---", "title:: not inline", "---", "body:: yes"].join("\n");
        expect(parseInline(content)).toEqual([{key: "body", content: "yes"}]);
    });

    it("does not hide inline fields after an unmatched leading thematic break", () => {
        expect(parseInline("---\nstatus:: open\nbody:: yes")).toEqual([
            {key: "status", content: "open"},
            {key: "body", content: "yes"},
        ]);
    });

    it("parses two adjacent bracketed fields", () => {
        expect(parseInline("(a:: 1)(b:: 2)")).toEqual([
            {key: "a", content: "1"},
            {key: "b", content: "2"},
        ]);
    });

    it("treats a backslash as an ordinary value character", () => {
        // A `\` before the closing bracket must not drop the field.
        expect(parseInline("(x:: a\\) (y:: b)")).toEqual([
            {key: "x", content: "a\\"},
            {key: "y", content: "b"},
        ]);
        expect(parseInline("(path:: C:\\)")).toEqual([{key: "path", content: "C:\\"}]);
        expect(parseInline("[note:: draft\\]")).toEqual([{key: "note", content: "draft\\"}]);
    });

    it("only strips a blockquote marker that is separated from the key by space", () => {
        // `> key::` (spaced) -> clean key; `>key::` keeps the marker so the key
        // is still locatable by the write path, mirroring the list-marker rule.
        expect(parseInline("> spaced:: v")).toEqual([{key: "spaced", content: "v"}]);
        expect(parseInline(">tight:: v")).toEqual([{key: ">tight", content: "v"}]);
        expect(parseInline("-tight:: v")).toEqual([{key: "-tight", content: "v"}]);
    });
});

describe("MetaEditParser inline value replacement", () => {
    it("replaces a full-line value to end of line without appending a bracket (#121)", () => {
        expect(replaceInline("ref:: [[Some Note]]", "ref", "[[Other Note]]")).toBe("ref:: [[Other Note]]");
        expect(replaceInline("note:: foo (bar)", "note", "baz (qux)")).toBe("note:: baz (qux)");
        expect(replaceInline("status:: open", "status", "closed")).toBe("status:: closed");
    });

    it("preserves a trailing carriage return when replacing a CRLF full-line field", () => {
        expect(replaceInline("status:: open\r", "status", "closed")).toBe("status:: closed\r");
    });

    it("preserves the wrapper of a bracketed field (#67)", () => {
        expect(replaceInline("[number:: 3]", "number", "4")).toBe("[number:: 4]");
        expect(replaceInline("(num:: 3)", "num", "4")).toBe("(num:: 4)");
    });

    it("updates only the targeted cell of a table row", () => {
        expect(replaceInline("| (task:: old) | (result:: None) |", "task", "DONE"))
            .toBe("| (task:: DONE) | (result:: None) |");
    });

    it("keeps surrounding markers and trailing text intact", () => {
        expect(replaceInline("> - bqListKey:: old", "bqListKey", "NEW")).toBe("> - bqListKey:: NEW");
        expect(replaceInline("(ref:: old) trailing", "ref", "NEW")).toBe("(ref:: NEW) trailing");
    });

    it("treats the new value literally (no $-group injection)", () => {
        expect(replaceInline("price:: x", "price", "$2 each")).toBe("price:: $2 each");
    });

    it("replaces every occurrence of a repeated key on the line", () => {
        expect(replaceInline("(k:: a) (k:: b)", "k", "X")).toBe("(k:: X) (k:: X)");
    });

    it("returns the line unchanged when the key is not present", () => {
        expect(replaceInline("foo:: bar", "other", "x")).toBe("foo:: bar");
    });
});
