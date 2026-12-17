import SchemePreview from '@storybook-internals/SchemePreview.vue';
import TypographyPreview from './TypographyPreview.vue';
import article from './article.html?raw';
import blocks from './blocks.html?raw';
import headings from './headings.html?raw';
import inline from './inline.html?raw';

export default {
	title: 'Foundations/Typography',
	tags: ['!dev'],
	argTypes: {
		title: { table: { category: 'Story settings' } },
		markup: { table: { category: 'Story settings' } },
	},
	parameters: {
		layout: 'fullscreen',
		docs: { toc: { headingSelector: 'h2' } },
	},
	render: (args, { globals }) => ({
		components: { TypographyPreview },
		setup: () => ({ args, globals }),
		template: '<TypographyPreview v-bind="args" :scheme="globals.previewSchemeToggler" />',
	}),
};

export const Article = {
	args: { title: 'Typography article', markup: article },
};

export const Headings = {
	args: { title: 'Heading levels 1 to 6', markup: headings },
};

export const Inline = {
	args: { title: 'Inline typography', markup: inline },
};

export const Blocks = {
	args: { title: 'Block typography', markup: blocks },
};

export const Scheme = {
	name: 'Scheme (Light/Dark)',
	render: () => ({
		components: { SchemePreview, TypographyPreview },
		setup: () => ({ markup: article }),
		template: `
			<SchemePreview v-slot="{ scheme }" class="sbfui-typography-comparison">
				<TypographyPreview :markup="markup" :scheme="scheme" :title="scheme === 'light' ? 'Light typography article' : 'Dark typography article'" />
			</SchemePreview>
		`,
	}),
};
