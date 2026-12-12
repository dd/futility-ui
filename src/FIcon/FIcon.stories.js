import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import { useToast } from 'vue-toastification';

import Readme from './README.md?raw';
import FIcon from '.';
import { ICON_LIST_SOLID, ICON_LIST_OUTLINE, ICON_LIST_OTHER } from './constants';


function copyWithSelection(icon) {
	const previousFocus = document.activeElement;
	const field = document.createElement('textarea');
	field.value = icon;
	field.readOnly = true;
	field.style.position = 'fixed';
	field.style.opacity = '0';
	document.body.append(field);

	try {
		field.focus({ preventScroll: true });
		field.select();
		if (!document.execCommand?.('copy')) throw new Error('Copy command failed');
	} finally {
		field.remove();
		previousFocus?.focus({ preventScroll: true });
	}
}


function useIconCopyHandler() {
	const toaster = useToast();

	return async (icon) => {
		try {
			const clipboard = navigator.clipboard;
			if (clipboard?.writeText) {
				await clipboard.writeText(icon);
			} else {
				copyWithSelection(icon);
			}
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
	},
	args: {
		name: '<name>',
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
				},
				args: {
					name: '<name>',
				},
			},
		},
	}).Scheme,
	name: 'Scheme (Light/Dark)',
};
