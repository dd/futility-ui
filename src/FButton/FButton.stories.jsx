import { h } from 'vue';
import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import PreviewTable from '@storybook-internals/PreviewTable.vue';
import FIcon from '@/FIcon';
import { ICON_LIST_SOLID, ICON_LIST_OUTLINE, ICON_LIST_OTHER } from '@/FIcon/constants';
import FButton from '.';
import { COMPONENT_TYPES, SIZE_CHOICES, COLOR_CHOICES, DESIGN_CHOICES, ICON_STYLE_CHOICES } from './constants';


export default {
	title: 'Basics/FButton',
	id: 'fbutton',
	component: FButton,
	parameters: {
		layout: 'centered',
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

		size: {
			options: SIZE_CHOICES,
			control: { type: 'select' },
		},

		design: {
			options: DESIGN_CHOICES,
			control: { type: 'select' },
		},

		icon: {
			options: [ undefined, ...ICON_STYLE_CHOICES ],
			control: {
				type: 'select',
				labels: {
					undefined: '—',
					...ICON_STYLE_CHOICES,
				},
			},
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
			name: 'icon',
			description: 'Icon used in the preview for icon buttons. This is a Storybook-only helper, not a real slot.',
			control: { type: 'select' },
			options: [ ...ICON_LIST_SOLID, ...ICON_LIST_OUTLINE, ...ICON_LIST_OTHER ],
			table: {
				category: 'slots',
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
		size: 'm',
		design: 'normal',
		disabled: false,
		busy: false,
		icon: undefined,
		noBusyLoader: false,
	},
};


export const Default = {
	render: (args, { argTypes }) => ({
		name: 'FButtonDefaultStory',
		props: Object.keys(argTypes),
		components: { FButton, FIcon },
		setup() { return { args }},
		template: `<FButton v-bind="args" :type="type" >
	<FIcon v-if="args.icon" :name="args.iconName" />
	<template v-else >{{ args.default }}</template>
</FButton>`,
	}),
	args: {
		default: 'Button',
		iconName: ICON_LIST_SOLID[0],
	},
};


export const Types = {
	parameters: {
		docs: {
			description: {
				story: `The \`type\` attribute defines the button type - either a regular button or a link. Tab to the anchor and press Enter to try activation with the disabled or busy control enabled.

\`\`\`html
<FButton type="<type>" >Button text</FButton>
\`\`\`
`,
			},
		},
	},
	render: (args, { argTypes }) => ({
		name: 'FButtonTypesStory',
		props: Object.keys(argTypes),
		components: { FButton, FIcon, PreviewTable },
		setup() {
			const LABELS = [
				'Button text',
				'Submit',
				'Anchor',
				'Router Link',
				'Nuxt Link',
			];
			return { args, COMPONENT_TYPES, LABELS };
		},
		template: `<PreviewTable><tbody>
	<tr v-for="type, i in COMPONENT_TYPES" :key="type" >
		<td class="sbfui-pt-label" >{{ type }}</td>
		<td>
			<FButton v-bind="args" :type="type" :href="type === 'a' ? '#button-types' : undefined" >{{ LABELS[i] }}</FButton>
		</td>
	</tr>
</tbody></PreviewTable>`,
	}),
	argTypes: {
		type: { control: { type: null }},
		default: { control: { type: null }},
		icon: { control: { type: null }},
		iconName: { control: { type: null }},
	},
	args: {
		type: '<type>',
		default: 'Button content',
	},
};


export const Design = {
	parameters: {
		docs: {
			description: {
				story: `The button supports several visual design variants.

\`\`\`html
<FButton design="<design>" >Button text</FButton>
\`\`\`
`,
			},
		},
	},
	render: (args, { argTypes }) => ({
		name: 'FButtonDesignStory',
		props: Object.keys(argTypes),
		components: { FButton, FIcon, PreviewTable },
		setup() {
			const LABELS = [
				'Normal',
				'Outline',
				'Transparent',
				'Text',
			];
			return { args, LABELS, DESIGN_CHOICES };
		},
		template: `<PreviewTable><tbody>
	<tr v-for="design, i in DESIGN_CHOICES" :key="design" >
		<td class="sbfui-pt-label" >{{ design }}</td>
		<td>
			<FButton v-bind="args" :design="design" >{{ LABELS[i] }}</FButton>
		</td>
	</tr>
</tbody></PreviewTable>`,
	}),
	argTypes: {
		design: { control: { type: null }},
		default: { control: { type: null }},
		icon: { control: { type: null }},
		iconName: { control: { type: null }},
	},
	args: {
		design: '<design>',
		default: 'Button content',
	},
};


const SIZE_HEIGHTS = { '3xs': '20px', '2xs': '28px', xs: '34px', s: '36px', m: '42px', l: '48px', xl: '52px' };
const SIZE_DESCRIPTION = `Predefined sizes for different contexts:

\`\`\`html
<FButton size="<size>" >Button text</FButton>
\`\`\`
`;

export const Sizes = makeAppearanceStories(FButton, {
	Sizes: {
		sizes: SIZE_CHOICES.map(size => ({ size, height: SIZE_HEIGHTS[size] })),
		examples: [
			{ props: { icon: undefined }, content: ({ args }) => args.default },
			{ cellAttrs: { align: 'center' }, content: ({ args }) => h(FIcon, { name: args.iconName }) },
		],
		story: {
			parameters: { docs: { description: { story: SIZE_DESCRIPTION }}},
			argTypes: {
				size: { control: { type: null }},
				default: { control: { type: null }},
				icon: {
					options: ICON_STYLE_CHOICES,
				},
			},
			args: {
				icon: ICON_STYLE_CHOICES[0],
				size: '<size>',
				default: 'Button text',
				iconName: 'plus',
			},
		},
	},
}).Sizes;


const ICON_DESCRIPTION = `Use the \`icon\` prop to render an icon-only button.

\`\`\`html
<FButton icon="<icon_style>" ><FIcon name="archive_solid" /></FButton>
\`\`\`
`;


export const Icon = {
	name: 'Icon-only mode',
	parameters: {
		docs: {
			description: { story: ICON_DESCRIPTION },
		},
	},
	render: (args, { argTypes }) => ({
		name: 'FButtonIconStory',
		props: Object.keys(argTypes),
		components: { FButton, FIcon, PreviewTable },
		setup() {
			return { args, ICON_STYLE_CHOICES };
		},
		template: `<PreviewTable><tbody>
	<tr v-for="istyle in ICON_STYLE_CHOICES" :key="istyle" >
		<td class="sbfui-pt-label" >{{ istyle }}</td>
		<td><FButton v-bind="args" :icon="istyle" ><FIcon :name="args.iconName" /></FButton></td>
	</tr>
</tbody></PreviewTable>`,
	}),
	argTypes: {
		icon: { control: { type: null }},
		default: { control: { type: null }},
	},
	args: {
		icon: ICON_STYLE_CHOICES.join('|'),
		iconName: ICON_LIST_SOLID[0],
	},
};


export const Content = {
	name: 'Content flexibility',
	render: (args, { argTypes }) => ({
		name: 'FButtonComplexContentStory',
		props: Object.keys(argTypes),
		components: { FButton, FIcon },
		setup() { return { args }},
		template: `<FButton v-bind="args" >
	{{ args.default }}
	<FIcon :name="args.iconName" />
</FButton>`,
	}),
	argTypes: {
		icon: { control: { type: null }},
	},
	args: {
		icon: undefined,
		default: 'Button text',
		iconName: ICON_LIST_SOLID[0],
	},
};


export const Busy = {
	name: 'Busy state',
	parameters: {
		docs: {
			description: {
				story: `Use the \`busy\` prop to disable the button and show a spinner.

\`\`\`html
<FButton :busy="true" >Button text</FButton>
\`\`\`
`,
			},
		},
	},
	render: (args, { argTypes }) => ({
		name: 'FButtonBusyStory',
		props: Object.keys(argTypes),
		components: { FButton, FIcon, PreviewTable },
		setup() { return { args }},
		template: `<PreviewTable><tbody>
	<tr>
		<td><FButton v-bind="args" :icon="undefined" >{{ args.default }}</FButton></td>
		<td><FButton v-bind="args" ><FIcon :name="args.iconName" /></FButton></td>
	</tr>
</tbody></PreviewTable>`,
	}),
	argTypes: {
		icon: {
			options: ICON_STYLE_CHOICES,
		},
	},
	args: {
		icon: ICON_STYLE_CHOICES[0],
		default: 'Button text',
		iconName: ICON_LIST_SOLID[0],
		busy: true,
	},
};


export const CustomSizes = {
	name: 'Custom Sizes',
	parameters: {
		controls: { include: ['design', 'color'] },
		docs: {
			description: {
				story: 'Сравни кнопки с кастомными размерами в трёх состояниях. Через Controls можно менять дизайн и цвет.',
			},
		},
	},
	render: (args) => ({
		components: { FButton, FIcon, PreviewTable },
		setup() {
			const rows = [
				{ label: 'Default' },
				{ label: 'Busy with spinner', busy: true },
				{ label: 'Busy without spinner', busy: true, noBusyLoader: true },
			];
			const iconStyle = {
				'--fui-b-height': '16px',
				'--fui-b-spacing-y': '2px',
				width: 'var(--fui-b-height)',
			};
			const columns = [
				{ label: 'Square 16 × 16', icon: 'square', size: '3xs', style: iconStyle, loaderStyle: { '--fui-b-bheight': '10px' } },
				{ label: 'Circle 16 × 16', icon: 'circle', size: '3xs', style: iconStyle, loaderStyle: { '--fui-b-bheight': '10px' } },
				{
					label: 'Text, min. 32 px',
					size: 'xs',
					style: {
						'--fui-b-height': '32px',
						'--fui-b-spacing-y': '6px',
						'--fui-b-spacing-x': '12px',
						'--fui-b-fontsize': '12px',
					},
					loaderStyle: {
						'--fui-b-bheight': '12px',
						'--fui-b-busy-i-left': '8px',
						'--fui-b-busy-c-transform': '12px',
					},
				},
			];
			return { args, rows, columns };
		},
		template: `<PreviewTable :rows="rows" :columns="columns" v-slot="{ row, column }">
	<FButton
		:color="args.color"
		:design="args.design"
		:size="column.size"
		:icon="column.icon"
		:busy="row.busy"
		:no-busy-loader="row.noBusyLoader"
		:style="[column.style, row.busy && !row.noBusyLoader ? column.loaderStyle : undefined]"
		:aria-label="column.icon ? 'Archive' : undefined"
	>
		<FIcon v-if="column.icon" name="archive_solid" />
		<template v-else>Save changes</template>
	</FButton>
</PreviewTable>`,
	}),
};


export const Colors = {
	name: 'Colors',
	parameters: {
		docs: {
			description: {
				story: `Use the \`color\` prop to select one of the predefined color variants:

\`\`\`html
<FButton color="<color>" >Button text</FButton>
\`\`\`
`,
			},
		},
	},
	render: (args, { argTypes }) => ({
		name: 'FButtonColorsStory',
		props: Object.keys(argTypes),
		components: { FButton, FIcon, PreviewTable },
		setup() {
			return { args, COLOR_CHOICES };
		},
		template: `<PreviewTable><tbody>
	<tr v-for="color in COLOR_CHOICES" :key="color" >
		<td class="sbfui-pt-label" >{{ color }}</td>
		<td>
			<FButton v-bind="args" :color="color" >
				<FIcon v-if="args.icon" :name="args.iconName" />
				<template v-else >{{ args.default }}</template>
			</FButton>
		</td>
	</tr>
</tbody></PreviewTable>`,
	}),
	argTypes: {
		color: { control: { type: null }},
	},
	args: {
		color: '<color>',
		default: 'Button text',
		iconName: ICON_LIST_SOLID[0],
	},
};


const SCHEME_TEMPLATE = `<PreviewTable><tbody>
	<tr v-for="color in COLOR_CHOICES" :key="color" >
		<td v-for="design in DESIGN_CHOICES" :key="design" >
			<FButton v-bind="args" :color="color" :design="design" >
				<FIcon v-if="args.icon" :name="args.iconName" />
				<template v-else >{{ args.default }}</template>
			</FButton>
		</td>
	</tr>
</tbody></PreviewTable>`;


export const Scheme = {
	...makeAppearanceStories(FButton, {
		Scheme: {
			content: (args, { argTypes }) => ({
				name: 'FButtonSchemeStory',
				props: Object.keys(argTypes),
				components: { FButton, FIcon },
				setup() {
					return { args, COLOR_CHOICES, DESIGN_CHOICES };
				},
				template: SCHEME_TEMPLATE,
			}),
			story: {
				argTypes: {
					color: { control: { type: null }},
					design: { control: { type: null }},
				},
				args: {
					default: 'Button text',
					color: '<color>',
					design: '<design>',
					iconName: ICON_LIST_SOLID[0],
				},
			},
		},
	}).Scheme,
	name: 'Scheme (Light/Dark)',
};
