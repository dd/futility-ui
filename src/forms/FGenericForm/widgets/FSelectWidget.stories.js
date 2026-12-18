import { WIDGET_BASE_ARG_TYPES, makeFGFWidgetRenderer, makeFGFWidgetStatesStory } from '../sb.stuff.js';
import { DEFAULT_WIDGETS } from '../constants.js';
import FSelectWidgetComponent from './FSelectWidget.vue';
import { getFormDefaults } from '../utils';


const DEFAULT_DESCRIPTION = `Use \`type: 'select'\` for one value or [\`type: 'multiselect'\`](?path=/docs/forms-form-composition-fgenericform-widgets-built-in-fmultiselectwidget--docs) for an array of values.

The widget renders \`FSelect\` or \`FMultiSelect\` inside \`FFormRow\`, driven by \`meta.choices\` - the same shape used by
\`FRadioButtonWidget\`: \`[{ value, label, disabled? }]\`.

Set \`meta.emptyOptionLabel\` to customize the placeholder and add an empty option.
In a required field the option is available only when \`meta.emptyOptionValue\` supplies a nonempty value.

Field-level flags \`disabled\`, \`required\`, and per-field \`fieldErrors\` are forwarded
automatically from the meta.

### Basic usage

Select this widget through the metadata on [FGenericForm](?path=/docs/forms-form-composition-fgenericform--docs).

\`\`\`js
import { ref } from 'vue';
import { FGenericForm } from 'futility-ui/forms/generic';

const meta = [{
	type: 'select',
	label: 'Plan',
	fields: [{ fieldName: 'plan' }],
	choices: [{ value: 'free', label: 'Free' }, { value: 'pro', label: 'Pro' }],
}];
const formData = ref({ plan: 'free' });
\`\`\`

\`\`\`html
<FGenericForm v-model="formData" :meta="meta" />
\`\`\``;


const PLAN_CHOICES = [
	{ value: 'free', label: 'Free' },
	{ value: 'pro', label: 'Pro' },
	{ value: 'enterprise', label: 'Enterprise' },
];


export default {
	title: 'Forms/Form Composition/FGenericForm/Widgets/Built-in/FSelectWidget',
	component: FSelectWidgetComponent,
	parameters: {
		layout: 'centered',
		docs: { description: { component: DEFAULT_DESCRIPTION }},
	},
	tags: [ 'autodocs' ],
	argTypes: {
		...WIDGET_BASE_ARG_TYPES,
		choices: {
			description: 'List of options: `[{ value, label, disabled? }]`.',
			control: 'object',
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
		emptyOptionLabel: {
			description: 'Text for the placeholder and, when available, the empty option.',
			control: 'text',
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
		emptyOptionValue: {
			description: 'Value emitted when the blank option is selected (defaults to `null`).',
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
	},
	render: makeFGFWidgetRenderer(),
	args: {
		type: 'select',
		label: 'Plan',
		helpText: 'Choose your subscription plan.',
		emptyOptionLabel: '---',
		choices: PLAN_CHOICES,
		fields: [{ fieldName: 'plan', default: null }],
		modelValue: { plan: null },
		layout: 'two_columns',
		size: 'm',
		fieldErrors: {},
	},
};


export const Default = {};


const STATES_DESCRIPTION = `Compare the read-only field with the other field configurations. It stays focusable and keeps its submitted value.`;

const STATES_META = [
	{
		type: 'select',
		label: 'Read only',
		choices: PLAN_CHOICES,
		fields: [{ fieldName: 'read_only', default: 'pro', readonly: true }],
	},
	{
		type: 'select',
		label: 'Plan',
		helpText: 'With empty option placeholder.',
		emptyOptionLabel: '---',
		choices: PLAN_CHOICES,
		fields: [{ fieldName: 'plan', default: null }],
	},
	{
		type: 'select',
		label: 'Role',
		helpText: 'Disabled select example.',
		choices: [
			{ value: 'viewer', label: 'Viewer' },
			{ value: 'editor', label: 'Editor' },
		],
		fields: [{ fieldName: 'role', default: 'viewer', disabled: true }],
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
validation messages. The select highlights in red and the message appears in a tooltip on the
error icon.`;

export const Errors = {
	parameters: {
		docs: { description: { story: ERRORS_DESCRIPTION }},
	},
	args: {
		fieldErrors: {
			plan: 'Please select a plan to continue.',
		},
	},
};
