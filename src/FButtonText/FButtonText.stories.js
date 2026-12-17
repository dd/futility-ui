import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import React from 'react';
import { Title, Primary, Controls, Stories, Markdown, Subtitle, Description } from '@storybook/addon-docs/blocks';

import FIcon from '@/FIcon';
import { ICON_LIST_SOLID, ICON_LIST_OUTLINE, ICON_LIST_OTHER } from '@/FIcon/constants';
import FButtonText from '.';
import { COMPONENT_TYPES, COLOR_CHOICES } from './constants';


const usage = `
A text-style button component. It behaves like \`FButton\`, but is visually presented as inline text.

Buttons with an icon keep the icon and label together when the surrounding text wraps. Press Tab to see how the browser outlines a text link that wraps across lines and a button with a label that wraps inside it.

### Usage

Import the component:

\`\`\`js
import { FButtonText } from 'futility-ui'
// or
import FButtonText from 'futility-ui/FButtonText'
\`\`\`

Use it in your template:

\`\`\`html
<FButtonText>Button</FButtonText>
\`\`\`

That's it!
`;


export default {
	title: 'Basics/FButtonText',
	id: 'fbuttontext',
	component: FButtonText,
	tags: [ 'autodocs' ],
	parameters: {
		layout: 'centered',
		docs: {
			description: {
				component: usage,
			},
		},
	},
	argTypes: {
		type: {
			options: COMPONENT_TYPES,
			control: { type: 'select' },
		},

		color: {
			options: COLOR_CHOICES,
			control: { type: 'select' },
		},

		// SLOTS
		default: {
			control: 'text',
			description: 'Content rendered in the default slot.',
			table: {
				category: 'slots',
				type: { summary: 'vnode' },
				defaultValue: { summary: null },
			},
		},

		iconName: {
			name: 'Preview icon',
			control: {
				type: 'select',
				labels: {
					undefined: '—',
					...ICON_LIST_SOLID,
					...ICON_LIST_OUTLINE,
					...ICON_LIST_OTHER,
				},
			},
			options: [ undefined, ...ICON_LIST_SOLID, ...ICON_LIST_OUTLINE, ...ICON_LIST_OTHER ],
			description: 'Icon rendered inside the button content in the preview.',
			table: {
				category: 'Story settings',
				type: { summary: 'text' },
				defaultValue: { summary: null },
			},
		},

		// EVENTS
		onClick: {
			action: 'click',
			description: 'Emitted when the button is clicked.',
			table: {
				category: 'events',
				type: { summary: null },
				defaultValue: { summary: null },
			},
		},
	},
	args: {
		type: 'button',
		color: 'primary',
		disabled: false,
		default: 'Button',
		iconName: undefined,
	},
};


export const Default = {
	render: (args, { argTypes }) => ({
		name: 'FButtonTextDefaultStory',
		props: Object.keys(argTypes),
		components: { FButtonText, FIcon },
		setup() { return { args }},
		template: '<FButtonText v-bind="args" :type="type" >{{ args.default }} <FIcon v-if="args.iconName" :name="args.iconName" /></FButtonText>',
	}),
};


export const Types = {
	parameters: {
		docs: {
			description: {
				story: `The \`type\` prop controls which underlying element is rendered. Tab to the link and press Enter to try activation in the disabled state.

\`\`\`html
<FButtonText type="<type>" >Button text</FButtonText>
\`\`\`
`,
			},
		},
	},
	render: (args, { argTypes }) => ({
		name: 'FButtonTextTypesStory',
		props: Object.keys(argTypes),
		components: { FButtonText },
		setup() { return { args }},
		template: `<p>The component supports several rendering modes:
	<FButtonText v-bind="args" type="button" >button</FButtonText>,
	<FButtonText v-bind="args" type="a" href="#button-text-types" >link</FButtonText>,
	<FButtonText v-bind="args" type="router-link" >&#x3C;router-link&#x3E;</FButtonText>
	or <FButtonText v-bind="args" type="nuxt-link" >&#x3C;nuxt-link&#x3E;</FButtonText>
</p>`,
	}),
	argTypes: {
		type: { control: { type: null }},
		default: { control: { type: null }},
		iconName: { control: { type: null }},
	},
	args: {
		type: '<type>',
		default: '<button_content>',
	},
};


export const Content = {
	name: 'Content flexibility',
	render: (args, { argTypes }) => ({
		name: 'FButtonTextIconStory',
		props: Object.keys(argTypes),
		components: { FButtonText, FIcon },
		setup() {
			return { args };
		},
		template: `<div>
	<p>
		A standard <FButtonText v-bind="args" >button</FButtonText>,
		a button with an <FButtonText v-bind="args" >icon <FIcon :name="args.iconName" /></FButtonText>,
		and an icon-only version <FButtonText v-bind="args" ><FIcon :name="args.iconName" /></FButtonText>.
	</p>
	<p style="max-inline-size: 24ch">
		See the <FButtonText v-bind="args" type="a" href="#button-text-wrapping">order history and shipping details</FButtonText> for more information.
	</p>
	<p style="max-inline-size: 24ch">
		<FButtonText v-bind="args" type="button">Show order history and shipping details</FButtonText>
	</p>
</div>`,
	}),
	argTypes: {
		default: { control: { type: null }},
	},
	args: {
		default: '<button_content>',
		iconName: 'copy_outline',
	},
};


export const Colors = {
	parameters: {
		docs: {
			description: {
				story: `The \`color\` prop controls the button's visual style:

\`\`\`html
<FButtonText color="<color>" >Button text</FButtonText>
\`\`\`
`,
			},
		},
	},
	render: (args, { argTypes }) => ({
		name: 'FButtonTextColorsStory',
		props: Object.keys(argTypes),
		components: { FButtonText, FIcon },
		setup() {
			return { args, COLOR_CHOICES };
		},
		template: `<p>Available color variants:
	<template v-for="color, i in COLOR_CHOICES" :key="color" >
		<template v-if="i > 0" >, </template>
		<FButtonText v-bind="args" :color="color" >
			{{ color }}
			<FIcon v-if="args.iconName" :name="args.iconName" />
		</FButtonText>
	</template>
</p>`,
	}),
	argTypes: {
		color: { control: { type: null }},
		default: { control: { type: null }},
	},
	args: {
		color: '<color>',
		default: '<button_content>',
	},
};


const SCHEME_TEMPLATE = `<PreviewTable><tbody>
	<tr v-for="color in COLOR_CHOICES" :key="color" >
		<td>
			<FButtonText v-bind="args" :color="color" >
				{{ color }}
				<FIcon v-if="args.iconName" :name="args.iconName" />
			</FButtonText>
		</td>
	</tr>
</tbody></PreviewTable>`;


export const Scheme = {
	...makeAppearanceStories(FButtonText, {
		Scheme: {
			content: (args, { argTypes }) => ({
				name: 'FButtonTextSchemeStory',
				props: Object.keys(argTypes),
				components: { FButtonText, FIcon },
				setup() {
					return { args, COLOR_CHOICES };
				},
				template: SCHEME_TEMPLATE,
			}),
			story: {
				argTypes: {
					color: { control: { type: null }},
					default: { control: { type: null }},
				},
				args: {
					color: '<color>',
					default: '<button_content>',
				},
			},
		},
	}).Scheme,
	name: 'Scheme (Light/Dark)',
};
