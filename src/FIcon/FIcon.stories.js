import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import PreviewTable from '@storybook-internals/PreviewTable.vue';
import { useToast } from 'vue-toastification';
import { writeClipboardText } from '../composables/clipboard.js';

import Readme from './README.md?raw';
import FIcon from '.';
import { ICON_LIST_SOLID, ICON_LIST_OUTLINE, ICON_LIST_OTHER } from './constants';


function useIconCopyHandler() {
	const toaster = useToast();

	return async (icon) => {
		try {
			await writeClipboardText(icon);
		} catch {
			toaster.error('Could not copy icon name');
			return;
		}

		toaster.success('Copied', { timeout: 3000 });
	};
}


export default {
	title: 'Foundations/FIcon',
	id: 'ficon',
	component: FIcon,
	parameters: {
		layout: 'centered',
		docs: { description: { component: Readme.replace(/^# .+\n?/m, '') }},
	},
	tags: [ 'autodocs' ],
	argTypes: {
		name: {
			options: [
				...ICON_LIST_SOLID,
				...ICON_LIST_OUTLINE,
				...ICON_LIST_OTHER,
			],
			control: { type: 'select' },
		},
		strokeMode: {
			options: [
				'fixed',
				'scaled',
			],
			control: { type: 'select' },
		},
	},
	args: {
		name: 'archive_solid',
	},
};


export const Default = {};


export const Diversity = {
	parameters: {
		docs: {
			description: {
				story: 'The source icon set is available [here](https://flowbite.com/icons/). Icons are being migrated into this component incrementally.',
			},
		},
	},
	render: (args, { argTypes, updateArgs }) => ({
		name: 'FIconDiversityStory',
		props: Object.keys(argTypes),
		components: { FIcon },
		setup() {
			const copyHandler = useIconCopyHandler();
			return { ...args, copyHandler, ICON_LIST_SOLID, ICON_LIST_OUTLINE, ICON_LIST_OTHER };
		},
		template: `
<div class="sbfui-icon_preview" >
	<FIcon
		v-for="icon in ICON_LIST_SOLID"
		:key="icon"
		:name="icon"
		@click="copyHandler(icon)"
	/>
</div>
<div class="sbfui-icon_preview" style="margin-top:40px" >
	<FIcon
		v-for="icon in ICON_LIST_OUTLINE"
		:key="icon"
		:name="icon"
		@click="copyHandler(icon)"
	/>
</div>
<div class="sbfui-icon_preview" style="margin-top:40px" >
	<FIcon
		v-for="icon in ICON_LIST_OTHER"
		:key="icon"
		:name="icon"
		:title="icon"
		@click="copyHandler(icon)"
	/>
</div>
`,
	}),
	argTypes: {
		name: { control: { type: null }},
		size: { control: { type: null } },
		strokeWidth: { control: { type: null } },
		strokeMode: { control: { type: null } },
	},
	args: {
		name: '<name>',
		size: '<size>',
		strokeWidth: '<width>',
		strokeMode: '<mode>',
	},
};

const SCHEME_TEMPLATE = `<div class="sbfui-icon_preview" >
	<FIcon
		v-for="icon in ICON_LIST_SOLID"
		:key="icon"
		:name="icon"
		@click="copyHandler(icon)"
	/>
</div>
<div class="sbfui-icon_preview" style="margin-top:40px" >
	<FIcon
		v-for="icon in ICON_LIST_OUTLINE"
		:key="icon"
		:name="icon"
		@click="copyHandler(icon)"
	/>
</div>
<div class="sbfui-icon_preview" style="margin-top:40px" >
	<FIcon
		v-for="icon in ICON_LIST_OTHER"
		:key="icon"
		:name="icon"
		:title="icon"
		@click="copyHandler(icon)"
	/>
</div>`;


const SIZES_TEMPLATE = `<PreviewTable class="sbfui-icon-sizes" :rows="rows" :columns="columns">
	<template #default="{ row, column }">
		<FIcon
			:name="args.name"
			:size="row.size"
			:stroke-width="args.strokeWidth"
			:stroke-mode="column.strokeMode"
		/>
		<div>{{ column.strokeMode === 'scaled' ? args.strokeWidth * row.size / 24 : args.strokeWidth }} px</div>
	</template>
</PreviewTable>`;

export const Sizes = {
	argTypes: {
		size: { control: { type: null } },
		strokeMode: { control: { type: null } },
		strokeWidth: {
			name: 'Stroke width at 24 px',
			control: { type: 'range', min: 1, max: 4, step: 0.5 },
		},
	},
	parameters: {
		docs: {
			description: {
				story: 'Compare scaled and fixed strokes at 12, 24, and 48 px. Use the stroke width control to change both columns. In Scaled mode, sizes without a whole-number scale factor relative to 24 px can produce fractional stroke widths and softer edges.',
			},
		},
	},
	render: (args) => ({
		components: { FIcon, PreviewTable },
		setup() {
			const rows = [12, 24, 48].map(size => ({ label: `${size} px`, size }));
			const columns = [
				{ label: 'Scaled', strokeMode: 'scaled' },
				{ label: 'Fixed', strokeMode: 'fixed' },
			];
			return { args, rows, columns };
		},
		template: SIZES_TEMPLATE,
	}),
	args: {
		name: 'cookie_outline',
		strokeWidth: 2,
		strokeMode: '<mode>',
		size: '<size>',
	},
};


export const Scheme = {
	...makeAppearanceStories(FIcon, {
		Scheme: {
			columnClass: 'sbfui-icon_preview-wrapper',
			content: (args, { argTypes, updateArgs }) => ({
				name: 'FIconSchemeStory',
				props: Object.keys(argTypes),
				components: { FIcon },
				setup() {
					const copyHandler = useIconCopyHandler();
					return { ...args, copyHandler, ICON_LIST_SOLID, ICON_LIST_OUTLINE, ICON_LIST_OTHER };
				},
				template: SCHEME_TEMPLATE,
			}),
			story: {
				argTypes: {
					name: { control: { type: null }},
					size: { control: { type: null } },
					strokeWidth: { control: { type: null } },
					strokeMode: { control: { type: null } },
				},
				args: {
					name: '<name>',
					size: '<size>',
					strokeWidth: '<width>',
					strokeMode: '<mode>',
				},
			},
		},
	}).Scheme,
	name: 'Scheme (Light/Dark)',
};
