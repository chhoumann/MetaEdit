// @ts-check
import { defineConfig } from 'astro/config';
import { createObsidianDocsConfig } from './src/obsidian-guide-theme/config/createObsidianDocsConfig.ts';

// Screenshots come in light and dark pairs named *-light.* and *-dark.*. Astro
// keeps the file name in the built image URL, so this shows the one that
// matches the current theme. Screenshots span the full content width like code
// blocks and tables, and a hairline frame keeps a light screenshot from
// blending into the light page.
const themedImages = `
.sl-markdown-content p:has(> img) { max-width: none; }
.sl-markdown-content img { border: 1px solid var(--og-line-strong); border-radius: var(--og-radius); }
:root[data-theme='light'] .sl-markdown-content img[src*='-dark.'],
:root[data-theme='dark'] .sl-markdown-content img[src*='-light.'] { display: none; }
`;

export default defineConfig(
	createObsidianDocsConfig({
		name: 'MetaEdit',
		slug: 'metaedit',
		icon: 'metaedit',
		tagline: "Edit YAML properties, inline Dataview fields, and tags in Obsidian from one menu, with Obsidian's own property widgets.",
		repoUrl: 'https://github.com/chhoumann/MetaEdit',
		siteUrl: 'https://metaedit.obsidian.guide',
		editBaseUrl: 'https://github.com/chhoumann/MetaEdit/edit/master/website/',
		sidebar: [
			{
				label: 'Start here',
				items: ['index', 'getting-started/installation', 'getting-started/quick-start', 'getting-started/whats-new'],
			},
			{
				label: 'Concepts',
				items: ['concepts/metadata-in-obsidian', 'concepts/what-metaedit-can-edit', 'concepts/write-safety'],
			},
			{
				label: 'Guides',
				items: [
					'guides/edit-properties',
					'guides/create-properties',
					'guides/lists-and-multi-values',
					'guides/edit-tags',
					'guides/delete-and-transform',
					'guides/bulk-edit',
					'guides/auto-properties',
					'guides/progress-properties',
					'guides/kanban-helper',
				],
			},
			{
				label: 'Developer API',
				items: ['api/overview', 'api/properties', 'api/yaml-paths', 'api/auto-properties', 'api/events', 'api/examples'],
			},
			{
				label: 'Cookbook',
				items: [
					'cookbook/reading-tracker',
					'cookbook/task-dashboard',
					'cookbook/templater-metadata-prompts',
					'cookbook/kanban-status-sync',
					'cookbook/bulk-cleanups',
					'cookbook/tracker-metrics',
				],
			},
			{ label: 'Reference', items: ['reference/commands-and-menus', 'reference/settings', 'reference/notices'] },
			{ label: 'Help', items: ['help/troubleshooting', 'help/faq', 'help/changelog'] },
		],
		head: [{ tag: 'style', content: themedImages }],
	}),
);
