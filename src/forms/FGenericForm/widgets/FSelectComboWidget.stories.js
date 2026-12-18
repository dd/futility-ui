import { WIDGET_BASE_ARG_TYPES, makeFGFWidgetRenderer, makeFGFWidgetStatesStory } from '../sb.stuff.js';
import { DEFAULT_WIDGETS } from '../constants.js';
import FSelectComboWidgetComponent from './FSelectComboWidget.vue';
import { getFormDefaults } from '../utils';


const DEFAULT_DESCRIPTION = `Use \`type: 'select_combo'\` for one value or [\`type: 'multiselect_combo'\`](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-fmultiselectcombowidget--docs) for an array of values.

The widget renders \`FSelectCombo\` or \`FMultiSelectCombo\` inside \`FFormRow\`, driven by two handler functions that
you provide on the meta entry:

- **\`meta.requestHandler(query, page, { signal })\`** - called on every query change and page load.
  Must return a Promise resolving to \`{ options: [{ value, label }], hasNext: boolean }\`.
- **\`meta.requestCurrentHandler(value)\`** - resolves the display labels for existing selections.
  For a single select it receives one value and returns a Promise resolving to \`{ value, label }\`.
  For a multiselect it receives an array of values and returns a Promise resolving to an array of options.

For REST APIs, you can use the [createRestHandlers](?path=/docs/forms-select-request-handlers-rest--docs)
utility from \`futility-ui/forms/requestHandlers\` to generate both handlers from a URL and
a mapping function - no boilerplate required.

Field-level flags \`disabled\`, \`required\`, and per-field \`fieldErrors\` are forwarded
automatically from the meta.

### Basic usage

Select this widget through the metadata on [FGenericForm](?path=/docs/forms-form-composition-fgenericform--docs).

\`\`\`js
import { ref } from 'vue';
import { FGenericForm } from 'futility-ui/forms/generic';
import { createLocalHandlers } from 'futility-ui/forms/requestHandlers';

const handlers = createLocalHandlers({
	options: [{ value: 'berlin', label: 'Berlin' }, { value: 'oslo', label: 'Oslo' }],
});

const meta = [{
	type: 'select_combo',
	label: 'City',
	fields: [{ fieldName: 'city' }],
	...handlers,
}];
const formData = ref({ city: 'berlin' });
\`\`\`

\`\`\`html
<FGenericForm v-model="formData" :meta="meta" />
\`\`\``;


const MOCK_OPTIONS = [
	{ value: 1, label: 'Amsterdam' },
	{ value: 2, label: 'Berlin' },
	{ value: 3, label: 'Copenhagen' },
	{ value: 4, label: 'Dublin' },
	{ value: 5, label: 'Edinburgh' },
	{ value: 6, label: 'Frankfurt' },
	{ value: 7, label: 'Geneva' },
	{ value: 8, label: 'Helsinki' },
	{ value: 9, label: 'Istanbul' },
	{ value: 10, label: 'Lisbon' },
	{ value: 11, label: 'London' },
	{ value: 12, label: 'Madrid' },
];

const mockRequestHandler = (query, _page, { signal }) => {
	return new Promise((resolve, reject) => {
		setTimeout(() => {
			if (signal?.aborted) {
				reject(new DOMException('Aborted', 'AbortError'));
				return;
			}
			let opts = [ ...MOCK_OPTIONS ];
			if (query) opts = opts.filter((o) => o.label.toLowerCase().includes(query.toLowerCase()));
			resolve({ options: opts, hasNext: false });
		}, 150);
	});
};

const mockRequestCurrentHandler = (value) => {
	return Promise.resolve(MOCK_OPTIONS.find((o) => o.value === value) ?? { value, label: String(value) });
};


export default {
	title: 'Forms/Form Composition/FGenericForm/Widgets/Built-in/FSelectComboWidget',
	component: FSelectComboWidgetComponent,
	parameters: {
		layout: 'centered',
		docs: { description: { component: DEFAULT_DESCRIPTION }},
	},
	tags: [ 'autodocs' ],
	argTypes: {
		...WIDGET_BASE_ARG_TYPES,
		requestHandler: {
			description: '`(query, page, { signal }) => Promise<{ options, hasNext }>` - fetches option pages.',
			control: false,
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
		requestCurrentHandler: {
			description: '`(value) => Promise<{ value, label }>` - resolves display label for an existing value.',
			control: false,
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
		placeholderLabel: {
			description: 'Placeholder text shown in the value display area when nothing is selected.',
			control: 'text',
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
		placeholderFilter: {
			description: 'Placeholder text shown inside the filter input.',
			control: 'text',
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
		texts: {
			description: 'Overrides the interface text through `meta.texts`. See [Localized texts](?path=/docs/forms-select-fselectcombo--docs#localized-texts) for keys and defaults.',
			control: 'object',
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
	},
	render: makeFGFWidgetRenderer(),
	args: {
		type: 'select_combo',
		label: 'City',
		helpText: 'Start typing to search.',
		placeholderLabel: 'Select a city',
		placeholderFilter: 'Type to filter…',
		requestHandler: mockRequestHandler,
		requestCurrentHandler: mockRequestCurrentHandler,
		fields: [{ fieldName: 'city_id', default: null }],
		modelValue: { city_id: null },
		layout: 'two_columns',
		size: 'm',
		fieldErrors: {},
	},
};


export const Default = {};


const STATES_DESCRIPTION = `Compare the read-only field with the other field configurations. It stays focusable and keeps its submitted value.`;

const STATES_META = [
	{
		type: 'select_combo',
		label: 'Read only',
		requestHandler: mockRequestHandler,
		requestCurrentHandler: mockRequestCurrentHandler,
		fields: [{ fieldName: 'read_only', default: 2, readonly: true }],
	},
	{
		type: 'select_combo',
		label: 'City',
		helpText: 'Default state.',
		placeholderLabel: 'Select a city',
		placeholderFilter: 'Type to filter…',
		requestHandler: mockRequestHandler,
		requestCurrentHandler: mockRequestCurrentHandler,
		fields: [{ fieldName: 'city_id', default: null }],
	},
	{
		type: 'select_combo',
		label: 'Country',
		helpText: 'Disabled autocomplete.',
		placeholderLabel: 'Select a country',
		placeholderFilter: 'Type to filter…',
		requestHandler: mockRequestHandler,
		requestCurrentHandler: mockRequestCurrentHandler,
		fields: [{ fieldName: 'country_id', default: null, disabled: true }],
	},
	{
		type: 'select_combo',
		label: 'Region',
		helpText: 'Required - clear button is hidden.',
		placeholderLabel: 'Select a region',
		placeholderFilter: 'Type to filter…',
		requestHandler: mockRequestHandler,
		requestCurrentHandler: mockRequestCurrentHandler,
		fields: [{ fieldName: 'region_id', default: null, required: true }],
	},
];


export const States = makeFGFWidgetStatesStory({
	parameters: {
		docs: { description: { story: STATES_DESCRIPTION }},
	},
	argTypes: {
		meta: { control: false },
		modelValue: { control: false },
	},
	args: {
		meta: STATES_META,
		modelValue: getFormDefaults(STATES_META, DEFAULT_WIDGETS),
	},
});


const ERRORS_DESCRIPTION = `Pass a \`fieldErrors\` object keyed by \`fieldName\` to surface
validation messages. The autocomplete highlights in red and the message appears in a tooltip on
the error icon.`;

export const Errors = {
	parameters: {
		docs: { description: { story: ERRORS_DESCRIPTION }},
	},
	args: {
		fieldErrors: {
			city_id: 'Please select a city to continue.',
		},
	},
};
