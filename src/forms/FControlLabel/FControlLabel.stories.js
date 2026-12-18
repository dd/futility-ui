import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import PreviewTable from '@storybook-internals/PreviewTable.vue';
import { computed } from 'vue';
import { useArgs } from 'storybook/preview-api';

import FCheckbox from '@/forms/FCheckbox';
import FSwitch from '@/forms/FSwitch';
import FRadioButton from '@/forms/FRadioButton';
import Readme from './README.md?raw';
import FControlLabel from '.';
import { SIZE_CHOICES, LAYOUT_CONTROL_FIRST, LAYOUT_CHOICES } from './constants';


const DEFAULT_TEMPLATE = `<FControlLabel v-bind="args" >
	<component :is="args.default" :size="args.size" :disabled="args.disabled" />
	<template #label v-if="args.labelSlot" ><span v-html="args.labelSlot" /></template>
</FControlLabel>`;


export default {
	title: 'Forms/Form Composition/FControlLabel',
	component: FControlLabel,
	parameters: {
		layout: 'centered',
		docs: {
			description: { component: Readme.replace(/^# .+\n?/m, '') },
		},
	},
	tags: [ 'autodocs' ],
	argTypes: {
		size: {
			options: SIZE_CHOICES,
			control: 'select',
		},
		layout: {
			options: LAYOUT_CHOICES,
			control: 'select',
			table: {
				defaultValue: { summary: `'${LAYOUT_CONTROL_FIRST}'` },
			},
		},
		default: {
			name: 'Preview control',
			description: 'Selects the form control rendered in the default slot.',
			control: 'text',
			table: {
				category: 'Story settings',
				type: { summary: 'string' },
				defaultValue: { summary: null },
			},
		},
		labelSlot: {
			name: 'Label slot',
			description: 'Slot for the label. Use when the label requires HTML or rich markup.',
			control: 'text',
			table: {
				category: 'slots',
				type: { summary: 'vnode' },
				defaultValue: { summary: null },
			},
		},
	},
	args: {
		size: 'm',
		label: '',
		layout: LAYOUT_CONTROL_FIRST,
		required: false,
		error: false,
		disabled: false,
		default: 'FCheckbox',
		labelSlot: 'Complex label with <a href="https://w.wiki/Pnc" target="_blank" >HTML</a>',
	},
	render: (args, { argTypes }) => {
		return {
			components: { FControlLabel, FCheckbox, FSwitch, FRadioButton },
			props: Object.keys(argTypes),
			setup: () => ({ args }),
			template: DEFAULT_TEMPLATE,
		};
	},
};


export const Default = {};


export const Required = {
	args: {
		label: 'Required option',
		labelSlot: '',
		required: true,
	},
};


const LAYOUTS_TEMPLATE = `<div class="sbfui-preview-flex-y sbfui-fcontrollabel-layouts" >
	<FControlLabel
		v-for="layout in LAYOUT_CHOICES"
		:key="layout"

		v-bind="args"
		:layout="layout"
	>
		<component :is="args.default" :size="args.size" :disabled="args.disabled" />
		<template #label v-if="args.labelSlot" ><span v-html="args.labelSlot" /></template>
	</FControlLabel>
</div>`;


export const Layouts = {
	parameters: {
		docs: {
			description: {
				story: 'The `layout` prop controls the order of the control and the label. '
					+ '`control_first` places the control on the left and the label on the right (default). '
					+ '`label_first` reverses the order.',
			},
		},
	},
	render: (args, { argTypes }) => ({
		name: 'FControlLabelLayoutsStory',
		props: Object.keys(argTypes),
		components: { FControlLabel, FCheckbox, FRadioButton, FSwitch },
		setup() {
			const clearArgs = computed(() => {
				const { 'layout': _a, ...filteredArgs } = args;
				return filteredArgs;
			});
			return { args: clearArgs, LAYOUT_CHOICES };
		},
		template: LAYOUTS_TEMPLATE,
	}),
	argTypes: {
		layout: { control: { type: null }},
	},
	args: {
		layout: '<layout>',
		default: 'FSwitch',
	},
};


const STATES_TEMPLATE = `<PreviewTable><tbody>
	<tr>
		<td></td>
		<td style="text-align:center;" class="sbfui-pt-label" >default</td>
		<td style="text-align:center;" class="sbfui-pt-label" >error</td>
	</tr>
	<tr>
		<td class="sbfui-pt-label" >default</td>
		<td>
			<FControlLabel v-bind="args" >
				<component :is="args.default" :size="args.size" />
				<template #label v-if="args.labelSlot" ><span v-html="args.labelSlot" /></template>
			</FControlLabel>
		</td>
		<td>
			<FControlLabel v-bind="args" error >
				<component :is="args.default" :size="args.size" error />
				<template #label v-if="args.labelSlot" ><span v-html="args.labelSlot" /></template>
			</FControlLabel>
		</td>
	</tr>
	<tr>
		<td class="sbfui-pt-label" >disabled</td>
		<td>
			<FControlLabel v-bind="args" disabled >
				<component :is="args.default" :size="args.size" disabled />
				<template #label v-if="args.labelSlot" ><span v-html="args.labelSlot" /></template>
			</FControlLabel>
		</td>
		<td>
			<FControlLabel v-bind="args" error disabled >
				<component :is="args.default" :size="args.size" error disabled />
				<template #label v-if="args.labelSlot" ><span v-html="args.labelSlot" /></template>
			</FControlLabel>
		</td>
	</tr>
</tbody></PreviewTable>`;


export const States = makeAppearanceStories(FControlLabel, {
	States: {
		content: (args, { argTypes }) => {
			return {
				components: { FControlLabel, FCheckbox, FRadioButton, FSwitch, PreviewTable },
				props: Object.keys(argTypes),
				setup() {
					const clearArgs = computed(() => {
						const { 'disabled': _a, 'error': _b, ...filteredArgs } = args;
						return filteredArgs;
					});
					return { args: clearArgs };
				},
				template: STATES_TEMPLATE,
			};
		},
		story: {
			parameters: {
				docs: {
					description: {
						story: 'The label color reflects the current state of the control: '
							+ 'it dims when the control is `disabled` and turns red when `error` is set. '
							+ 'Both props can be combined.',
					},
				},
			},
			argTypes: {
				disabled: { control: { type: null }},
				error: { control: { type: null }},
			},
			args: {
				label: 'Label',
				error: '<error>',
				disabled: '<disabled>',
				labelSlot: '',
			},
		},
	},
}).States;


const SIZES_TEMPLATE = `<div class="sbfui-preview-flex-y" style="align-items:flex-start;" >
	<FControlLabel
		v-for="size in SIZE_CHOICES"
		:key="size[0]"

		v-bind="args"
		:size="size"
		:label="\`Size \${ size.toUpperCase() }\`"
	>
		<component :is="args.default" :size="size" :disabled="args.disabled" />
	</FControlLabel>
</div>`;


export const Sizes = makeAppearanceStories(FControlLabel, {
	Sizes: {
		content: (args, { argTypes }) => ({
			name: 'FControlLabelSizesStory',
			props: Object.keys(argTypes),
			components: { FControlLabel, FCheckbox, FRadioButton, FSwitch },
			setup() {
				const clearArgs = computed(() => {
					const { 'size': _a, 'label': _b, 'labelSlot': _c, ...filteredArgs } = args;
					return filteredArgs;
				});
				return { args: clearArgs, SIZE_CHOICES };
			},
			template: SIZES_TEMPLATE,
		}),
		story: {
			parameters: {
				docs: {
					description: {
						story: 'Pass the same `size` value to both `FControlLabel` and the wrapped control to keep them aligned.',
					},
				},
			},
			argTypes: {
				label: { control: { type: null }},
				size: { control: { type: null }},
				labelSlot: { control: { type: null }},
			},
			args: {
				label: '<label>',
				size: '<size>',
				labelSlot: '<label slot>',
			},
		},
	},
}).Sizes;


const CONTROLS_TEMPLATE = `<div class="sbfui-preview-flex-y" style="align-items: stretch;" >
	<FControlLabel v-bind="args" >
		<FCheckbox :disabled="args.disabled" :size="args.size" />
		<template #label v-if="args.labelSlot" ><span v-html="args.labelSlot" /></template>
	</FControlLabel>
	<FControlLabel v-bind="args" >
		<FRadioButton :disabled="args.disabled" :size="args.size" />
		<template #label v-if="args.labelSlot" ><span v-html="args.labelSlot" /></template>
	</FControlLabel>
	<FControlLabel v-bind="args" >
		<FSwitch :disabled="args.disabled" :size="args.size" />
		<template #label v-if="args.labelSlot" ><span v-html="args.labelSlot" /></template>
	</FControlLabel>
</div>`;


export const Controls = {
	parameters: {
		docs: {
			description: {
				story: '`FControlLabel` is control-agnostic - it works with `FCheckbox`, `FRadioButton`, `FSwitch`, '
					+ 'or any other element placed in the default slot.',
			},
		},
	},
	render: (args, { argTypes }) => {
		return {
			components: { FControlLabel, FCheckbox, FRadioButton, FSwitch },
			props: Object.keys(argTypes),
			setup() { return { args }; },
			template: CONTROLS_TEMPLATE,
		};
	},
	argTypes: {
		default: { control: { type: null }},
	},
	args: {
		default: '<default>',
	},
};


const SCHEME_TEMPLATE = `<PreviewTable><tbody>
		<tr>
			<td>
				<FControlLabel v-bind="args" >
					<component :is="args.default" :size="args.size" />
					<template #label v-if="args.labelSlot" >
						<span v-html="args.labelSlot" />
					</template>
				</FControlLabel>
			</td>
		</tr>
		<tr>
			<td>
				<FControlLabel v-bind="args" disabled >
					<component :is="args.default" :size="args.size" disabled />
					<template #label v-if="args.labelSlot" >
						<span v-html="args.labelSlot" />
					</template>
				</FControlLabel>
			</td>
		</tr>
		<tr>
			<td>
				<FControlLabel v-bind="args" error >
					<component :is="args.default" :size="args.size" />
					<template #label v-if="args.labelSlot" >
						<span v-html="args.labelSlot" />
					</template>
				</FControlLabel>
			</td>
		</tr>
		<tr>
			<td>
				<FControlLabel v-bind="args" error disabled >
					<component :is="args.default" :size="args.size" disabled />
					<template #label v-if="args.labelSlot" >
						<span v-html="args.labelSlot" />
					</template>
				</FControlLabel>
			</td>
		</tr>
</tbody></PreviewTable>`;

export const Scheme = {
	...makeAppearanceStories(FControlLabel, {
		Scheme: {
			content: (args, { argTypes }) => ({
				props: Object.keys(argTypes),
				components: { FControlLabel, FCheckbox },
				setup() {
					const newArgs = computed(() => {
						const result = { ...args };
						delete result['error'];
						delete result['disabled'];
						return result;
					});
					return { args: newArgs };
				},
				template: SCHEME_TEMPLATE,
			}),
			story: {
				argTypes: {
					error: { control: { type: null }},
					disabled: { control: { type: null }},
				},
				args: {
					error: '<error>',
					disabled: '<disabled>',
				},
			},
		},
	}).Scheme,
	name: 'Scheme (Light/Dark)',
};
