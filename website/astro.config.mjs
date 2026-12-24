// @ts-check
import { defineConfig } from 'astro/config';
import { createObsidianDocsConfig } from './src/obsidian-guide-theme/config/createObsidianDocsConfig.ts';

/** Loads the site's palette, type, and navigation script on every page, on top of the shared theme. */
const siteExtras = {
	name: 'metaedit-site-extras',
	hooks: {
		/** @param {{ injectScript: (stage: 'page-ssr' | 'page', content: string) => void }} options */
		'astro:config:setup': ({ injectScript }) => {
			injectScript('page-ssr', "import '/src/styles/site.css';");
			injectScript('page', "import '/src/scripts/nav.ts';");
		},
	},
};

const config = createObsidianDocsConfig({
	name: 'MetaEdit',
	slug: 'metaedit',
	icon: { src: '/icon.svg' },
	tagline: "A free Obsidian plugin for changing a note's properties, inline fields, and tags from one menu, and for updating whole folders at once.",
	repoUrl: 'https://github.com/chhoumann/MetaEdit',
	siteUrl: 'https://metaedit.obsidian.guide',
	editBaseUrl: 'https://github.com/chhoumann/MetaEdit/edit/master/website/',
	sidebar: [
		{
			label: 'Start here',
			items: ['getting-started/installation', 'getting-started/quick-start', 'concepts/metadata-in-obsidian'],
		},
		{
			label: 'Everyday guides',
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
			label: 'Recipes',
			items: [
				'cookbook/reading-tracker',
				'cookbook/kanban-status-sync',
				'cookbook/bulk-cleanups',
				'cookbook/tracker-metrics',
				'cookbook/task-dashboard',
				'cookbook/templater-metadata-prompts',
			],
		},
		{
			label: 'Reference',
			items: [
				'reference/commands-and-menus',
				'reference/settings',
				'concepts/what-metaedit-can-edit',
				'help/troubleshooting',
				'help/faq',
				'help/changelog',
			],
		},
		{
			label: 'Developer API',
			items: [
				'api/overview',
				'api/properties',
				'api/yaml-paths',
				'api/auto-properties',
				'api/events',
				'api/examples',
				'concepts/write-safety',
			],
		},
	],
	redirects: {
		'/getting-started/': '/getting-started/quick-start/',
		'/getting-started/whats-new/': '/help/changelog/',
		'/reference/notices/': '/help/troubleshooting/',
	},
});

config.integrations?.push(siteExtras);

// Pages open on text, so a separate stylesheet request is a whole round trip before anything paints.
config.build = { inlineStylesheets: /** @type {const} */ ('always') };

export default defineConfig(config);
