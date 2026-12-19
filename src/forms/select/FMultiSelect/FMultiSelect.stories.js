import { makeSelectAppearanceStories } from '../selectAppearanceStories.js';
import { markRaw, ref } from 'vue';

import { makeRenderer } from '@/sb.stuff.js';
import FMultiSelect from './index.vue';
import ComponentSource from './index.vue?raw';
import { readPropDescriptions } from '../storyPropDescriptions.js';
import { SIZE_CHOICES } from './constants.js';


const OPTIONS = [
	{ value: 'design', label: 'Design' },
	{ value: 'development', label: 'Development' },
	{ value: 'analytics', label: 'Analytics' },
	{ value: 'support', label: 'Support', disabled: true },
	{ value: 'marketing', label: 'Marketing' },
	{ value: 'operations', label: 'Operations' },
];

const SIZE_HEIGHTS = { s: '36px', m: '42px', xl: '52px' };

const GROUPED_OPTIONS = [
	{
		key: 'product',
		label: 'Product',
		options: [
			{ value: 'design', label: 'Design', description: 'Research and interface design' },
			{ value: 'development', label: 'Development', description: 'Web and platform engineering' },
			{ value: 'analytics', label: 'Analytics', description: 'Product and business insights' },
		],
	},
	{
		key: 'business',
		label: 'Business operations',
		options: [
			{ value: 'support', label: 'Support', description: 'Customer support', disabled: true },
			{ value: 'marketing', label: 'Marketing', description: 'Growth and communications' },
			{ value: 'operations', label: 'Operations', description: 'Internal operations' },
		],
	},
	{
		key: 'empty',
		label: 'Empty group',
		options: [],
	},
];

const RichOption = markRaw({
	name: 'FMultiSelectRichOption',
	props: {
		option: Object,
		selected: Boolean,
		active: Boolean,
		disabled: Boolean,
		group: Object,
	},
	computed: {
		initials() {
			return this.option.label
				.split(/\s+/)
				.map((part) => part[0])
				.join('')
				.slice(0, 2);
		},
	},
	template: `
		<span style="display: flex; align-items: center; gap: 10px; min-width: 0;">
			<span
				aria-hidden="true"
				style="
					display: grid;
					place-items: center;
					width: 28px;
					height: 28px;
					flex: 0 0 28px;
					border-radius: 999px;
					background-color: light-dark(var(--fui-color-gray-100), var(--fui-color-gray-700));
					font-size: 10px;
					font-weight: 700;
				"
			>{{ initials }}</span>
			<span style="display: block; min-width: 0;">
				<span style="display: block; font-weight: 500;">{{ option.label }}</span>
				<span style="display: block; margin-top: 3px; opacity: .7; font-size: 12px;">
					{{ option.description }}
				</span>
			</span>
		</span>
	`,
});


const modelDescriptions = readPropDescriptions(ComponentSource);

export default {
	title: 'Forms/Select/FMultiSelect',
	component: FMultiSelect,
	parameters: {
		layout: 'centered',
	},
	argTypes: {
		modelValue: {
			...modelDescriptions.modelValue,
			table: { category: 'props', type: { summary: 'array' } },
		},
		open: {
			...modelDescriptions.open,
			control: 'boolean',
			table: { category: 'props', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
		},
		size: {
			options: SIZE_CHOICES,
			control: 'select',
		},
		density: {
			options: [ 'default', 'compact' ],
			control: 'select',
		},
		optionComponent: {
			control: false,
			table: { type: { summary: 'Component' } },
		},
		class: { description: 'CSS classes of the outer field frame.', table: { category: 'attributes' } },
		style: { description: 'Styles of the outer field frame.', table: { category: 'attributes' } },
		'update:modelValue': {
			description: 'Emits the updated array after selection or clearing.',
			action: 'update:modelValue',
			control: false,
			table: { category: 'events', type: { summary: '(values: unknown[])' } },
		},
		'update:open': {
			description: 'Emits the new panel open state.',
			action: 'update:open',
			control: false,
			table: { category: 'events', type: { summary: '(open: boolean)' } },
		},
		value: {
			name: '#value',
			description: 'Replaces the label of the selected options or the hint in the field.',
			control: false,
			table: { category: 'slots', type: { summary: '{ values, options, open, clear }' } },
		},
		option: {
			name: '#option',
			description: 'Replaces the row content. Calling toggle(option) switches its mark.',
			control: false,
			table: { category: 'slots', type: { summary: '{ option, selected, active, disabled, group, toggle }' } },
		},
		indicator: {
			name: '#indicator',
			description: 'Replaces the mark before the option label.',
			control: false,
			table: { category: 'slots', type: { summary: '{ option, selected, active, disabled, group }' } },
		},
		'group-label': {
			name: '#group-label',
			description: 'Replaces the group heading. index is the position of the group in the displayed list.',
			control: false,
			table: { category: 'slots', type: { summary: '{ group, index }' } },
		},
		empty: {
			name: '#empty',
			description: 'Replaces the empty list message. The slot has no parameters.',
			control: false,
			table: { category: 'slots', type: { summary: 'vnode' } },
		},
		'slot:loading': {
			name: '#loading',
			description: 'Replaces the loading status. The slot has no parameters.',
			control: false,
			table: { category: 'slots', type: { summary: 'vnode' } },
		},
		'before-options': {
			name: '#before-options',
			description: 'Adds content before the option list, for example a "Select all" action.',
			control: false,
			table: { category: 'slots', type: { summary: '{ values, options, open, clear, close }' } },
		},
		'after-options': {
			name: '#after-options',
			description: 'Adds content after the option list, for example a reset button.',
			control: false,
			table: { category: 'slots', type: { summary: '{ values, options, open, clear, close }' } },
		},
		'expose:open': {
			name: 'open()',
			description: 'Opens the dropdown panel and moves focus to the list. Available in custom mode.',
			control: false,
			table: { category: 'expose', type: { summary: '() => void' } },
		},
		close: {
			name: 'close()',
			description: 'Closes the panel. restoreFocus: true returns focus to the button.',
			control: false,
			table: { category: 'expose', type: { summary: '(options?: { restoreFocus?: boolean }) => void' } },
		},
		focus: {
			name: 'focus()',
			description: 'Moves focus to the button or the native select.',
			control: false,
			table: { category: 'expose', type: { summary: '() => void' } },
		},
		clear: {
			name: 'clear()',
			description: 'Clears an enabled optional field, closes the panel and returns focus.',
			control: false,
			table: { category: 'expose', type: { summary: '() => void' } },
		},
	},
	render: makeRenderer([ 'modelValue', 'open' ]),
	args: {
		modelValue: [ 'design', 'development' ],
		open: false,
		optionList: OPTIONS,
		placeholder: 'Select departments',
		emptyText: 'No departments',
		loadingText: 'Loading departments…',
		size: 'm',
		disabled: false,
		required: false,
		error: false,
		loading: false,
		density: 'default',
		name: 'departments',
		dropdownClass: 'sbfui-select-panel',
		style: 'width: 320px;',
	},
};


export const Default = {
	parameters: { docs: { description: { story: 'The list stays open while you mark rows. Clicking again removes the mark.' } } },
};

export const WithoutClear = {
	parameters: { docs: { description: { story: 'Hide the clear button of an optional field while keeping individual selections editable.' } } },
	args: { showClearButton: false },
};

export const Loading = {
	parameters: { docs: { description: { story: 'While the list is empty, the field shows the placeholder. Open the panel to see the loading status.' } } },
	args: {
		optionList: [],
		modelValue: [],
		loading: true,
	},
};

export const Compact = {
	parameters: { docs: { description: { story: 'Compact list rows at the regular field size. Open the panel to compare with the regular density.' } } },
	args: {
		density: 'compact',
	},
};

export const Grouped = {
	parameters: { docs: { description: { story: 'Marks in different groups belong to one model. Support is disabled, the arrow keys skip it, and the empty group is not shown.' } } },
	args: {
		optionList: GROUPED_OPTIONS,
		modelValue: [ 'development', 'marketing' ],
	},
};

export const CustomOptionComponent = {
	parameters: { docs: { description: { story: 'The row component adds initials and a department description.' } } },
	args: {
		optionList: GROUPED_OPTIONS,
		modelValue: [ 'development' ],
		optionComponent: RichOption,
		nativeOnMobile: false,
		style: 'width: 380px;',
	},
};

export const OptionSlotOverride = {
	parameters: { docs: { description: { story: 'Slots change the group headings and the labels of the marked rows.' } } },
	render: (args) => {
		return {
			name: 'FMultiSelectOptionSlotStory',
			components: { FMultiSelect },
			setup() {
				const selected = ref([...args.modelValue]);
				return { args, selected };
			},
			template: `
				<FMultiSelect v-bind="args" v-model="selected">
					<template #group-label="{ group }">
						{{ group.label }} · {{ group.options.length }}
					</template>
					<template #option="{ option, selected: isSelected }">
						<span style="display: flex; justify-content: space-between; gap: 12px; width: 100%;">
							<span>{{ option.label }}</span>
							<small style="opacity: .7;">{{ isSelected ? 'Included' : option.description }}</small>
						</span>
					</template>
				</FMultiSelect>
			`,
		};
	},
	args: {
		optionList: GROUPED_OPTIONS,
		modelValue: [ 'analytics' ],
		nativeOnMobile: false,
		style: 'width: 400px;',
	},
};

export const CustomValue = {
	parameters: { docs: { description: { story: 'The value slot replaces the default field label: here it shows the first selected option and the number of the others.' } } },
	args: { modelValue: [ 'design', 'development', 'analytics' ], nativeOnMobile: false },
	render: (args) => {
		return {
			name: 'FMultiSelectCustomValueStory',
			components: { FMultiSelect },
			setup() {
				const selected = ref([...args.modelValue]);
				return { args, selected };
			},
			template: `
				<FMultiSelect v-bind="args" v-model="selected">
					<template #value="{ options }">
						<template v-if="options.length">
							{{ options[0].label }}<template v-if="options.length > 1"> +{{ options.length - 1 }}</template>
						</template>
						<template v-else>{{ args.placeholder }}</template>
					</template>
				</FMultiSelect>
			`,
		};
	},
};

const appearance = makeSelectAppearanceStories(FMultiSelect, {
	sizes: SIZE_CHOICES,
	heights: SIZE_HEIGHTS,
	empty: () => [],
	sample: () => [OPTIONS[0].value],
});

export const States = appearance.States;
export const Sizes = appearance.Sizes;
export const Scheme = {
	...appearance.Scheme,
	name: 'Scheme (Light/Dark)',
};


export const SelectedFirst = {
	parameters: { docs: { description: { story: 'Marked rows, including those from different groups, are moved to the top without a group heading. Marking rows in an open list does not change the order; it is recalculated the next time the list opens.' } } },
	args: { selectedFirst: true, optionList: GROUPED_OPTIONS, modelValue: [ 'operations', 'analytics' ], nativeOnMobile: false },
};

export const SelectionSummary = {
	parameters: { docs: { description: { story: 'A counter is shown for four or more values. The clear button resets the whole selection.' } } },
	args: { modelValue: ['design', 'development', 'analytics', 'operations'] },
};

export const FormValidation = {
	parameters: { docs: { description: { story: 'An empty array blocks submission. After a selection, Submit shows the field values from FormData, and Reset restores the initial array.' } } },
	args: { modelValue: [], required: true },
	render: args => ({
		components: { FMultiSelect },
		setup: () => ({ args, values: ref([...args.modelValue]), submitted: ref(null), submit: form => new FormData(form).getAll(args.name) }),
		template: `<form @submit.prevent="submitted = submit($event.target)" @reset="submitted = null">
			<FMultiSelect v-bind="args" v-model="values" aria-label="Departments" />
			<button type="submit">Submit</button> <button type="reset">Reset</button>
			<pre>{{ submitted }}</pre>
		</form>`,
	}),
};
