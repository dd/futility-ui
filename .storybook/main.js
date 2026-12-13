// This file has been automatically migrated to valid ESM format by Storybook.
import { resolve, dirname } from 'path';
import { readdirSync } from 'node:fs';
import { loadConfigFromFile } from 'vite';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import remarkGfm from 'remark-gfm';


const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const isPublicBuild = process.env.STORYBOOK_PUBLIC === 'true';
const STORY_FILE_PATTERN = /(?:\.mdx|\.stories\.(?:js|jsx|mjs|ts|tsx))$/;

const collectPublicStories = (directory, storybookPath = '../src') =>
	readdirSync(directory, { withFileTypes: true })
		.flatMap((entry) => {
			if (entry.isDirectory()) {
				if (entry.name.startsWith('_')) return [];
				if (storybookPath === '../src' && entry.name === 'select-kit') return [];

				return collectPublicStories(
					resolve(directory, entry.name),
					`${storybookPath}/${entry.name}`,
				);
			}

			return STORY_FILE_PATTERN.test(entry.name)
				? [ `${storybookPath}/${entry.name}` ]
				: [];
		})
		.sort();

const stories = isPublicBuild
	? collectPublicStories(resolve(__dirname, '../src'))
	// `!(_*)` skips files placed directly in `_`-prefixed folders (drafts) in the dev build too
	: [
		'../src/**/!(_*)/*.mdx',
		'../src/**/!(_*)/*.stories.@(js|jsx|mjs|ts|tsx)',
	];

// Storybook's HTML grammar highlights Vue markup and embedded JavaScript and CSS.
function remarkVueCode() {
	return function visit(node) {
		if (node.type === 'code' && node.lang === 'vue') node.lang = 'html';
		node.children?.forEach(visit);
	};
}

/** @type { import('@storybook/vue3-vite').StorybookConfig } */
const config = {
	stories,

	addons: [
		// '@storybook/addon-links',
		// '@storybook/addon-essentials',
		'@chromatic-com/storybook',
		// '@storybook/addon-interactions',
		// 'storybook-addon-mock',
		'storybook-preview-scheme-toggler',
		{
			name: '@storybook/addon-docs',
			options: {
				// MDX without GFM renders tables, strikethrough and task lists as plain text
				mdxPluginOptions: {
					mdxCompileOptions: {
						remarkPlugins: [ remarkGfm, remarkVueCode ],
					},
				},
			},
		},
		// '@storybook/addon-actions',
		'storybook/actions',
	],

	framework: {
		name: '@storybook/vue3-vite',
		options: {},
	},

	async viteFinal(config) {
		const viteConfigPath = path.resolve(__dirname, '../vite.config.js');
		const { config: origConfig } = await loadConfigFromFile({}, viteConfigPath);

		config.build = {
			...config.build,
			'cssTarget': origConfig.build.cssTarget,
			'cssCodeSplit': origConfig.build.cssCodeSplit,
			'treeShaking': origConfig.build.treeShaking,
			'chunkSizeWarningLimit': 1000,
		};

		config.resolve.alias = {
			...config.resolve.alias,
			'./assets/sprite.svg': resolve(__dirname, '../dist/assets/sprite.svg'),
		};
		return config;
	},
};
export default config;
