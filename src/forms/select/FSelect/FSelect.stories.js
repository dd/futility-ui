import { computed, markRaw, ref } from 'vue';

import { makeRenderer } from '@/sb.stuff.js';
import FSelect from './index.vue';
import ComponentSource from './index.vue?raw';
import { readPropDescriptions } from '../storyPropDescriptions.js';
import { SIZE_CHOICES } from './constants.js';


const OPTIONS = [
	{ value: 'design', label: 'Design' },
	{ value: 'development', label: 'Development' },
	{ value: 'delivery', label: 'Delivery' },
	{ value: 'support', label: 'Support', disabled: true },
	{ value: 'marketing', label: 'Marketing' },
	{ value: 'management', label: 'Management' },
];

const SIZE_HEIGHTS = { s: '37px', m: '42px', xl: '52px' };

const comparisonArgs = (args) => computed(() => {
	const { modelValue, open, style, ...props } = args;
	return props;
});

const GROUPED_OPTIONS = [
	{
		key: 'product',
		label: 'Product',
		options: [
			{ value: 'design', label: 'Design' },
			{ value: 'development', label: 'Development' },
		],
	},
	{
		key: 'business',
		label: 'Business',
		options: [
			{ value: 'support', label: 'Support', disabled: true },
			{ value: 'marketing', label: 'Marketing' },
		],
	},
];

const USERS = [
	{ value: 1, label: 'Anna Smirnova', role: 'Designer' },
	{ value: 2, label: 'Ivan Petrov', role: 'Developer' },
	{ value: 3, label: 'Maria Kozlova', role: 'Manager' },
];

const UserOption = markRaw({
	name: 'FSelectUserOption',
	props: {
		option: Object,
		selected: Boolean,
		active: Boolean,
		disabled: Boolean,
		group: Object,
	},
	computed: {
		initials() {
			return this.option.label.split(/\s+/).map((part) => part[0]).join('');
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
					background: color-mix(in srgb, currentColor 12%, transparent);
					font-size: 10px;
					font-weight: 700;
				"
			>{{ initials }}</span>
			<span style="display: block; min-width: 0;">
				<span style="display: block; font-weight: 500;">{{ option.label }}</span>
				<span style="display: block; margin-top: 3px; opacity: .7; font-size: 12px;">{{ option.role }}</span>
			</span>
		</span>
	`,
});


const modelDescriptions = readPropDescriptions(ComponentSource);

export default {
	title: 'Forms/Select/FSelect',
	component: FSelect,
	parameters: { layout: 'centered' },
	argTypes: {
		modelValue: {
			...modelDescriptions.modelValue,
			table: { category: 'props', type: { summary: 'unknown' }, defaultValue: { summary: 'null' } },
		},
		open: {
			...modelDescriptions.open,
			control: 'boolean',
			table: { category: 'props', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
		},
		optionList: {
			table: { type: { summary: 'SelectOptionList' } },
		},
		emptyOptionValue: {
			table: { type: { summary: 'unknown' } },
		},
		density: {
			options: [ 'default', 'compact' ],
			control: 'select',
			table: { type: { summary: "'default' | 'compact'" } },
		},
		isValueEqual: {
			table: { type: { summary: '(a, b) => boolean' } },
		},
		getOptionKey: {
			table: { type: { summary: '(option, index) => unknown' } },
		},
		getGroupKey: {
			table: { type: { summary: '(group, index) => PropertyKey' } },
		},
		optionComponent: {
			control: false,
			table: { type: { summary: 'Component' } },
		},
		serializeValue: {
			table: { type: { summary: '(value) => string' } },
		},
		size: {
			options: SIZE_CHOICES,
			control: 'select',
			table: { type: { summary: "'s' | 'm' | 'xl'" } },
		},
		class: { description: 'CSS classes of the outer container.', table: { category: 'attributes' } },
		style: { description: 'Styles of the outer container.', table: { category: 'attributes' } },
		'update:modelValue': {
			description: 'Emits the new value on selection, clearing or form reset.',
			action: 'update:modelValue',
			control: false,
			table: { category: 'events', type: { summary: '(value: unknown)' } },
		},
		'update:open': {
			description: 'Emits the new panel open state.',
			action: 'update:open',
			control: false,
			table: { category: 'events', type: { summary: '(open: boolean)' } },
		},
		value: {
			name: '#value',
			description: 'Replaces the label in the button. While the option is unknown, `option` is `null`.',
			control: false,
			table: { category: 'slots', type: { summary: '{ value, option }' } },
		},
		option: {
			name: '#option',
			description: 'Replaces the content of an option row.',
			control: false,
			table: { category: 'slots', type: { summary: '{ option, selected, active, disabled, group }' } },
		},
		'group-label': {
			name: '#group-label',
			description: 'Replaces the group heading.',
			control: false,
			table: { category: 'slots', type: { summary: '{ group, index }' } },
		},
		empty: {
			name: '#empty',
			description: 'Replaces the empty list message. The slot has no parameters.',
			control: false,
			table: { category: 'slots', type: { summary: 'vnode' } },
		},
		'expose:open': {
			name: 'open()',
			description: 'Opens the panel and moves focus to the list. Available in custom mode.',
			control: false,
			table: { category: 'expose', type: { summary: '() => void' } },
		},
		close: {
			name: 'close()',
			description: 'Closes the panel. `restoreFocus: true` returns focus to the button.',
			control: false,
			table: { category: 'expose', type: { summary: '(options?: { restoreFocus?: boolean }) => void' } },
		},
		focus: {
			name: 'focus()',
			description: 'Focuses the button or the native field.',
			control: false,
			table: { category: 'expose', type: { summary: '() => void' } },
		},
	},
	render: makeRenderer([ 'modelValue', 'open' ]),
	args: {
		modelValue: 'design',
		open: false,
		optionList: OPTIONS,
		placeholder: 'Choose a department',
		nativeOnMobile: true,
		size: 'm',
		disabled: false,
		required: false,
		error: false,
		density: 'default',
		name: 'department',
		dropdownClass: 'sbfui-select-panel',
		style: 'width: 320px;',
	},
};


export const Default = {};

export const States = {
	parameters: {
		layout: 'padded',
		controls: { exclude: [ 'modelValue', 'open', 'style', 'disabled', 'error' ] },
		docs: { description: { story: 'Regular field and field with an error, with and without a selected value. The bottom two rows show the same variants for the disabled field.' } },
	},
	args: { nativeOnMobile: false },
	render: (args) => ({
		components: { FSelect },
		setup() {
			const columns = [
				{ label: 'Default', error: false },
				{ label: 'Error', error: true },
			];
			const selectedValue = OPTIONS[0].value;
			const rows = ref([
				{ label: 'Default', disabled: false, values: [ null, null ] },
				{ label: 'With value', disabled: false, values: [ selectedValue, selectedValue ] },
				{ label: 'Disabled', disabled: true, values: [ null, null ] },
				{ label: 'Disabled + value', disabled: true, values: [ selectedValue, selectedValue ] },
			]);
			return { columns, rows, selectArgs: comparisonArgs(args) };
		},
		template: `
			<table class="sbfui-preview-table" style="width: 100%; table-layout: fixed">
				<colgroup><col style="width: 5rem"><col><col></colgroup>
				<thead>
					<tr>
						<td></td>
						<th v-for="column in columns" :key="column.label" scope="col" class="sbfui-pt-min_label">{{ column.label }}</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="row in rows" :key="row.label">
						<th scope="row" class="sbfui-pt-min_label" style="padding: 8px; text-align: left">{{ row.label }}</th>
						<td v-for="(column, index) in columns" :key="column.label">
							<FSelect
								v-bind="selectArgs"
								v-model="row.values[index]"
								:aria-label="row.label + ', ' + column.label"
								:disabled="row.disabled"
								:error="column.error"
							/>
						</td>
					</tr>
				</tbody>
			</table>
		`,
	}),
};

export const Sizes = {
	parameters: {
		layout: 'padded',
		controls: { exclude: [ 'modelValue', 'open', 'style', 'size' ] },
		docs: { description: { story: 'Comparison of sizes s, m and xl. The field height in pixels is shown on the left.' } },
	},
	args: { nativeOnMobile: false },
	render: (args) => ({
		components: { FSelect },
		setup() {
			const rows = ref(SIZE_CHOICES.map(size => ({ size, value: null })));
			return { rows, heights: SIZE_HEIGHTS, selectArgs: comparisonArgs(args) };
		},
		template: `
			<table class="sbfui-preview-table" style="width: 100%; max-width: 700px; margin-inline: auto">
				<colgroup><col style="width: 3rem"><col style="width: 2rem"><col></colgroup>
				<tbody>
					<tr v-for="row in rows" :key="row.size">
						<td class="sbfui-pt-label">{{ heights[row.size] }}</td>
						<th scope="row" class="sbfui-pt-min_label">{{ row.size }}</th>
						<td>
							<FSelect
								v-bind="selectArgs"
								v-model="row.value"
								:aria-label="'Size ' + row.size"
								:size="row.size"
							/>
						</td>
					</tr>
				</tbody>
			</table>
		`,
	}),
};

export const Scheme = {
	name: 'Scheme (Light/Dark)',
	parameters: {
		layout: 'fullscreen',
		controls: { exclude: [ 'modelValue', 'open', 'style', 'disabled' ] },
		docs: { description: { story: 'Light theme on the left, dark on the right. In each theme you can open the active select and compare the field and list styling. The bottom field is disabled.' } },
	},
	args: { nativeOnMobile: false },
	render: (args) => ({
		components: { FSelect },
		setup() {
			const schemes = ref([
				{ name: 'light', value: null },
				{ name: 'dark', value: null },
			]);
			return { schemes, selectArgs: comparisonArgs(args) };
		},
		template: `
			<div class="sbpst-scheme_preview sbpst-row">
				<div
					v-for="scheme in schemes"
					:key="scheme.name"
					:class="'sbpst-' + scheme.name"
				>
					<table class="sbfui-preview-table" style="width: 100%">
						<tbody>
							<tr><td>
								<FSelect
									v-bind="selectArgs"
									v-model="scheme.value"
									:aria-label="scheme.name + ' scheme'"
									:disabled="false"
									:dropdown-class="[selectArgs.dropdownClass, 'sbfui-select-panel-' + scheme.name]"
								/>
							</td></tr>
							<tr><td>
								<FSelect
									v-bind="selectArgs"
									:aria-label="scheme.name + ' scheme, disabled'"
									:dropdown-class="[selectArgs.dropdownClass, 'sbfui-select-panel-' + scheme.name]"
									disabled
								/>
							</td></tr>
						</tbody>
					</table>
				</div>
			</div>
		`,
	}),
};

export const Placeholder = {
	args: {
		modelValue: null,
	},
};

export const Grouped = {
	args: {
		optionList: GROUPED_OPTIONS,
	},
};

export const TypeAhead = {
	parameters: { docs: { description: { story: 'Type d, de or del with the list open and confirm the highlighted option with Enter.' } } },
	args: {
		modelValue: null,
	},
};

export const CustomOption = {
	parameters: { docs: { description: { story: 'Rows show an avatar and a job title. The system picker is disabled for this example.' } } },
	args: {
		modelValue: 2,
		optionList: USERS,
		optionComponent: UserOption,
		nativeOnMobile: false,
		placeholder: 'Choose a user',
		name: 'user',
	},
};

export const EmptyOption = {
	parameters: { docs: { description: { story: 'The "No department" item writes null. It is available in a required field too; the placeholder does not count as a selected option.' } } },
	args: { modelValue: 'design', required: true, allowEmpty: true, emptyOptionLabel: 'No department' },
};

export const ClearValue = {
	parameters: { docs: { description: { story: 'The clear button of an optional field writes emptyOptionValue. Here it is the string "none"; because allowEmpty is off, the placeholder is shown after clearing.' } } },
	args: { emptyOptionValue: 'none', clearLabel: 'Clear selection' },
};

export const ObjectValues = {
	parameters: { docs: { description: { story: 'The model value and the option value are different objects with the same data. By default the comparison matches the native select v-model in Vue. Pass Object.is to compare by reference.' } } },
	args: {
		modelValue: { id: 1 },
		optionList: [ { value: { id: 1 }, label: 'Design' }, { value: { id: 2 }, label: 'Development' } ],
	},
};

export const FormValidation = {
	parameters: { docs: { description: { story: 'Submit checks required and shows the FormData. Turn on allowEmpty to add a valid empty item, or turn off required to test clearing. Reset restores the value passed when the form was mounted.' } } },
	args: { modelValue: null, required: true, nativeOnMobile: false, emptyOptionLabel: 'No department' },
	render: (args) => ({
		components: { FSelect },
		setup() {
			const value = ref(args.modelValue);
			const submitted = ref(null);
			const submit = (event) => { submitted.value = Object.fromEntries(new FormData(event.target)); };
			return { args, value, submitted, submit };
		},
		template: `
			<form @submit.prevent="submit" @reset="submitted = null" style="display: grid; gap: 12px;">
				<FSelect v-bind="args" v-model="value" aria-label="Department" />
				<div style="display: flex; gap: 16px;">
					<button type="submit">Submit</button>
					<button type="reset">Reset</button>
				</div>
				<pre>Model: {{ JSON.stringify(value) }}</pre>
				<pre v-if="submitted">FormData: {{ submitted }}</pre>
			</form>
		`,
	}),
};

export const PendingOption = {
	parameters: { docs: { description: { story: 'The model already holds 42. Click "Load option" to see the Design label once the option appears in the list.' } } },
	args: { modelValue: 42, optionList: [{ value: 42, label: 'Design' }], required: true },
	render: (args) => ({
		components: { FSelect },
		setup() {
			return { args, loaded: ref(false) };
		},
		template: `
			<div style="display: grid; gap: 12px;">
				<FSelect v-bind="args" :option-list="loaded ? args.optionList : []" aria-label="Department" />
				<button type="button" @click="loaded = !loaded">
					{{ loaded ? 'Reset list' : 'Load option' }}
				</button>
			</div>
		`,
	}),
};
