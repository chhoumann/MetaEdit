import { setIcon } from "obsidian";
import type { Attachment } from "svelte/attachments";

export function icon(name: string): Attachment<HTMLElement> {
	return (node) => setIcon(node, name);
}
