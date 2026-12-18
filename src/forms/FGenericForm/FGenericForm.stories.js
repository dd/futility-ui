import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import PreviewData from '@storybook-internals/PreviewData.vue';
import { computed, ref } from 'vue';
import { useArgs } from 'storybook/preview-api';

import FButton from '@/FButton';
import { makeRenderer, makeUpdateArg } from '@/sb.stuff.js';

import { createLocalHandlers } from '../select/requestHandlers/index.js';
import Readme from './README.md?raw';
import { META_BASIC } from './sb.stuff.js';
import FGenericForm from '.';
import { getFormDefaults, getDiff, getDataForQuery } from './utils';
import { DEFAULT_WIDGETS, LAYOUT_CHOICES, SIZE_CHOICES } from './constants.js';


export default {
	title: 'Forms/Form Composition/FGenericForm',
	component: FGenericForm,
	parameters: {
		layout: 'centered',
		docs: {
			description: { component: Readme.replace(/^# .+\n?/m, '') },
		},
	},
	tags: [ 'autodocs' ],
	argTypes: {
		modelValue: {
			description: 'Current form data object (v-model).',
			table: { category: 'props' },
		},
		'update:modelValue': {
			action: 'update:modelValue',
			description: 'Emitted when any field value changes.',
			control: false,
			table: { category: 'events', type: { summary: null }},
		},
		widgetSize: {
			options: SIZE_CHOICES,
			control: 'select',
		},
		layout: {
			options: LAYOUT_CHOICES,
			control: 'select',
		},
	},
	render: makeRenderer(['modelValue']),
	args: {
		meta: META_BASIC,
		modelValue: getFormDefaults(META_BASIC, DEFAULT_WIDGETS),
		errors: {},
		widgets: {},
		layout: 'two_columns',
		autoLayoutBreakpoint: 400,
		widgetSize: 'm',
	},
};


export const Default = {};


const ERROR_META = [
	{
		type: 'text',
		label: 'Project name',
		fields: [{ fieldName: 'projectName', required: true }],
	},
	{
		type: 'textarea',
		label: 'Description',
		fields: [{ fieldName: 'description' }],
	},
];


export const Errors = {
	parameters: {
		docs: {
			description: {
				story: 'Click Save with Project name empty, then hover over the error icon to read the field error. Enter a name and click Save again to see a simulated form-level error. The surrounding form reserves space for that message above the Save button.',
			},
		},
	},
	argTypes: {
		meta: { control: false },
		modelValue: { control: false },
		errors: { control: false },
	},
	args: {
		meta: ERROR_META,
		modelValue: getFormDefaults(ERROR_META, DEFAULT_WIDGETS),
		layout: 'one_column',
	},
	render: args => ({
		components: { FButton, FGenericForm },
		setup() {
			const model = ref({ ...args.modelValue });
			const fieldErrors = ref({});
			const formError = ref('');

			function save() {
				const hasProjectName = model.value.projectName.trim() !== '';
				fieldErrors.value = hasProjectName ? {} : { projectName: 'Enter a project name.' };
				formError.value = hasProjectName ? 'This project changed on the server. Reload it before saving.' : '';
			}

			return { args, model, fieldErrors, formError, save };
		},
		template: `
			<form novalidate style="inline-size: 24rem; max-inline-size: 100%;" @submit.prevent="save">
				<FGenericForm v-bind="args" v-model="model" :errors="fieldErrors" />
				<p role="status" style="min-block-size: 3em; margin-block: 0.75rem 0.5rem; color: var(--fui-color-error);">
					{{ formError }}
				</p>
				<FButton type="submit">Save</FButton>
			</form>
		`,
	}),
};


const SIZES_DESCRIPTION = `The \`widgetSize\` prop is forwarded to each widget's \`FFormRow\` as the
\`size\` prop. The value is free-form - just make sure every widget in use supports the
corresponding size index. All built-in widgets support \`'s'\`, \`'m'\` (default), and \`'xl'\`.`;


const SIZES_TEMPLATE = `<div class="sbfui-preview-flex-y sbfui-fgenericform-sizes" >
	<div
		v-for="size in SIZE_CHOICES"
		:key="size"
	>
		<p class="sbfui-fgenericform-label" >{{ size }}</p>
		<FGenericForm v-bind="args" :widget-size="size" />
	</div>
</div>`;


export const Sizes = makeAppearanceStories(FGenericForm, {
	Sizes: {
		content: (args) => {
			const [ , updateArgs ] = useArgs();
			const modelValueArg = makeUpdateArg('modelValue', updateArgs);
			return {
				name: 'FGenericFormSizesStory',
				components: { FGenericForm },
				setup() {
					const newArgs = computed(() => {
						const result = { ...args };
						delete result[modelValueArg[1]];
						result[modelValueArg[0]] = modelValueArg[2];
						return result;
					});
					return { args: newArgs, SIZE_CHOICES };
				},
				template: SIZES_TEMPLATE,
			};
		},
		story: {
			parameters: {
				docs: { description: { story: SIZES_DESCRIPTION }},
			},
			argTypes: {
				widgetSize: { control: false },
			},
			args: {
				widgetSize: '<size>',
			},
		},
	},
}).Sizes;


const UTILITIES_DESCRIPTION = `Three utility functions ship alongside the component.

\`\`\`js
import { getFormDefaults, getDiff, getDataForQuery } from 'futility-ui/forms/generic';
\`\`\`

**\`getFormDefaults(meta, widgets?)\`** produces initial form data from the meta array.
If a field has an explicit \`default\` key, that value is used without normalization. Array defaults are copied.
If \`default\` is absent, the widget's \`normalize\` function is called with \`undefined\` to derive
a type-appropriate empty value - e.g. \`''\` for text, \`false\` for checkbox, or \`null\` for text
with \`allowNull: true\`.

**\`getDiff(meta, currentData, originalData, widgets?)\`** returns only the fields whose normalised
values differ from \`originalData\`. It is designed for PATCH requests: pass the server response as
\`originalData\` and you get exactly what changed.

**\`getDataForQuery(meta, currentData, widgets?)\`** is shorthand for diffing against
\`getFormDefaults(meta, widgets)\`. Returns only non-default values, keeping the URL short.

Both diff functions use the built-in widget configuration automatically. Pass a custom widget map as needed. They compare normalized values, preserve explicit changed values and omit unchanged defaults.

Try clearing Department, entering zero for Quantity, switching Enabled off and clearing or changing the Statuses selection. The PATCH output retains these changes. The query output contains values that differ from the defaults.`;


const UTILITIES_TEMPLATE = `<div class="sbfui-fgenericform-utils" >
	<div>
		<p class="sbfui-fgenericform-label" >Form schema</p>
		<FGenericForm v-bind="args" />
		<div>
			<p class="sbfui-fgf-utils-label-second" >initialData</p>
			<PreviewData :value="initialData" />
		</div>
		<div>
			<p class="sbfui-fgf-utils-label-second" >modelValue (v-model)</p>
			<PreviewData :value="args.modelValue" />
		</div>
	</div>
	<div>
		<p class="sbfui-fgenericform-label" >Utils</p>
		<div>
			<p class="sbfui-fgf-utils-label-second is-first" >getFormDefaults (defaults data)</p>
			<PreviewData :value="defaultData" />
		</div>
		<div>
			<p class="sbfui-fgf-utils-label-second" >getDiff (vs initialData)</p>
			<PreviewData :value="diff" />
		</div>
		<div>
			<p class="sbfui-fgf-utils-label-second" >getDataForQuery (vs defaults)</p>
			<PreviewData :value="queryData" />
		</div>
	</div>
</div>`;


const UTILITIES_META = [
	{
		type: 'select', label: 'Department', allowEmpty: true, emptyOptionLabel: 'No department',
		choices: [{ value: 'sales', label: 'Sales' }, { value: 'support', label: 'Support' }],
		fields: [{ fieldName: 'department', default: 'sales' }],
	},
	{ type: 'number', label: 'Quantity', fields: [{ fieldName: 'quantity', default: 1 }] },
	{ type: 'switch', label: 'Enabled', fields: [{ fieldName: 'enabled', default: true }] },
	{
		type: 'tag_panel', label: 'Statuses',
		choices: [{ value: 'draft', label: 'Draft' }, { value: 'review', label: 'Review' }, { value: 'done', label: 'Done' }],
		fields: [{ fieldName: 'statuses' }],
	},
];

const UTILITIES_INITIAL_DATA = {
	department: 'sales', quantity: 3, enabled: true, statuses: ['draft', 'review'],
};


export const Utilities = {
	parameters: {
		docs: { description: { story: UTILITIES_DESCRIPTION }},
	},
	render: (args, context) => {
		const story = makeRenderer(['modelValue'])(args, context);
		return {
			...story,
			name: 'FGenericFormUtilitiesStory',
			components: { FGenericForm, PreviewData },
			setup() {
				const { args: formArgs } = story.setup();
				const initialData = UTILITIES_INITIAL_DATA;

				const defaultData = computed(() => getFormDefaults(args.meta, args.widgets));
				const diff = computed(() => getDiff(
					args.meta, formArgs.value.modelValue, initialData, args.widgets
				));
				const queryData = computed(() => getDataForQuery(
					args.meta, formArgs.value.modelValue, args.widgets
				));

				return { args: formArgs, initialData, defaultData, diff, queryData };
			},
			template: UTILITIES_TEMPLATE,
		};
	},
	args: {
		meta: UTILITIES_META,
		modelValue: {
			...UTILITIES_INITIAL_DATA,
			statuses: [...UTILITIES_INITIAL_DATA.statuses],
		},
	},
};


const LAYOUT_DESCRIPTION = `
Each built-in widget uses \`FFormRow\` internally - \`two_columns\`, \`one_column\` and custom
layouts are documented in [FFormRow](?path=/docs/forms-form-composition-fformrow--docs).

\`FGenericForm\` adds a single layout on top: \`auto\`. It measures its own container width
and switches between \`two_columns\` and \`one_column\` at the \`autoLayoutBreakpoint\` threshold.

\`\`\`html
<FGenericForm v-model="formData" :meta="meta" layout="auto" />

<!-- custom breakpoint -->
<FGenericForm v-model="formData" :meta="meta" layout="auto" :auto-layout-breakpoint="400" />
\`\`\``;


const LAYOUT_TEMPLATE = `<div class="sbfui-fgenericform-layouts" >
	<div>
		<p class="sbfui-fgenericform-label" >wide container (≥ 400px) → two_columns</p>
		<FGenericForm v-bind="args" class="is-wide" />
	</div>

	<div>
		<p class="sbfui-fgenericform-label" >narrow container (< 400px) → one_column</p>
		<FGenericForm v-bind="args" class="is-narrow" />
	</div>
</div>`;


export const Layouts = {
	parameters: {
		docs: { description: { story: LAYOUT_DESCRIPTION }},
	},
	render: (args) => {
		const [ , updateArgs ] = useArgs();
		const modelValueArg = makeUpdateArg('modelValue', updateArgs);
		return {
			name: 'FGenericFormLayoutStory',
			components: { FGenericForm },
			setup() {
				const newArgs = computed(() => {
					const result = { ...args };
					delete result[modelValueArg[1]];
					result[modelValueArg[0]] = modelValueArg[2];
					return result;
				});
				return { args: newArgs };
			},
			template: LAYOUT_TEMPLATE,
		};
	},
	argTypes: {
		layout: { control: false },
		autoLayoutBreakpoint: { control: false },
	},
	args: {
		layout: 'auto',
		autoLayoutBreakpoint: 400,
	},
};


const SCHEME_TEMPLATE = `
<FGenericForm v-bind="args" />
`;


export const Scheme = {
	...makeAppearanceStories(FGenericForm, {
		Scheme: {
			content: (args) => {
				const [ , updateArgs ] = useArgs();
				const modelValueArg = makeUpdateArg('modelValue', updateArgs);
				return {
					name: 'FGenericFormSchemeStory',
					components: { FGenericForm },
					setup() {
						const newArgs = computed(() => {
							const result = { ...args };
							delete result[modelValueArg[1]];
							result[modelValueArg[0]] = modelValueArg[2];
							return result;
						});
						return { args: newArgs };
					},
					template: SCHEME_TEMPLATE,
				};
			},
		},
	}).Scheme,
	name: 'Scheme (Light/Dark)',
};


const REGION_OPTIONS = [
	{ value: 'eu', label: 'Europe' },
	{ value: 'as', label: 'Asia' },
];
const CITY_OPTIONS = [
	{ value: 0, label: 'Berlin' },
	{ value: 1, label: 'Lisbon' },
	{ value: 2, label: 'Paris' },
];
const cityHandlers = createLocalHandlers({ options: CITY_OPTIONS });
const citiesHandlers = createLocalHandlers({ options: CITY_OPTIONS, multiple: true });

const SELECT_META = [
	{ type: 'select', label: 'Region', choices: REGION_OPTIONS, fields: [{ fieldName: 'region' }] },
	{ type: 'multiselect', label: 'Regions', choices: REGION_OPTIONS, fields: [{ fieldName: 'regions' }] },
	{ type: 'select_combo', label: 'City ID', ...cityHandlers, fields: [{ fieldName: 'city_id', default: 1 }] },
	{ type: 'multiselect_combo', label: 'City IDs', ...citiesHandlers, fields: [{ fieldName: 'city_ids', default: [0, 1] }] },
	{
		type: 'input_autocomplete',
		label: 'City name',
		placeholder: 'Type a city name',
		requestHandler: cityHandlers.requestHandler,
		fields: [{ fieldName: 'city_name' }],
	},
];


export const SelectWidgets = {
	parameters: {
		docs: { description: { story: 'Compare the form values for static and searchable selects. In City name, type a place outside the list or choose a suggestion to insert its label.' } },
	},
	args: {
		meta: SELECT_META,
		modelValue: getFormDefaults(SELECT_META, DEFAULT_WIDGETS),
		layout: 'one_column',
	},
	render: (args, context) => ({
		...makeRenderer(['modelValue'])(args, context),
		components: { FGenericForm, PreviewData },
		template: `
			<div class="sbfui-preview-columns">
				<div>
					<p class="sbfui-label">Form fields</p>
					<FGenericForm v-bind="args" />
				</div>
				<div>
					<p class="sbfui-label">Form model</p>
					<PreviewData :value="args.modelValue" />
				</div>
			</div>
		`,
	}),
};

const FILE_META = [
	{
		type: 'file',
		label: 'Document',
		accept: '.pdf',
		fields: [{ fieldName: 'document', required: true }],
	},
	{
		type: 'file_area',
		label: 'Images',
		accept: 'image/*',
		multiple: true,
		fields: [{ fieldName: 'images', attrs: { browseColor: 'gray-200' } }],
	},
];

export const FileFields = {
	parameters: {
		docs: { description: { story: 'Choose a PDF in the compact field or drop images onto the area. Selected filenames appear next to the form.' } },
	},
	argTypes: { meta: { control: false }, modelValue: { control: false } },
	args: { meta: FILE_META, layout: 'one_column' },
	render: args => ({
		components: { FGenericForm, PreviewData },
		setup() {
			const model = ref(getFormDefaults(args.meta, DEFAULT_WIDGETS));
			const names = computed(() => Object.fromEntries(Object.entries(model.value)
				.map(([name, files]) => [name, files.map(file => file.name)])));
			return { args, model, names };
		},
		template: `
			<div class="sbfui-preview-columns">
				<FGenericForm v-bind="args" v-model="model" />
				<PreviewData :value="names" />
			</div>
		`,
	}),
};
