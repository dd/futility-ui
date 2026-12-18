import { WIDGET_BASE_ARG_TYPES, makeFGFWidgetRenderer, makeFGFWidgetStatesStory } from '../sb.stuff.js';
import FRadioButtonWidgetComponent from './FRadioButtonWidget.vue';
import { getFormDefaults } from '../utils';
import { DEFAULT_WIDGETS } from '../constants.js';


const DESCRIPTION = `\`FRadioButtonWidget\` is the built-in widget for \`type: 'radio'\`.
It renders a group of \`FRadioButton\` inputs with \`FControlLabel\`, driven by \`meta.choices\`.
The field value is the selected choice's \`value\`.

### Basic usage

Select this widget through the metadata on [FGenericForm](?path=/docs/forms-form-composition-fgenericform--docs).

\`\`\`js
import { ref } from 'vue';
import { FGenericForm } from 'futility-ui/forms/generic';

const meta = [{
	type: 'radio',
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
	title: 'Forms/Form Composition/FGenericForm/Widgets/Built-in/FRadioButtonWidget',
	component: FRadioButtonWidgetComponent,
	parameters: {
		layout: 'centered',
		docs: { description: { component: DESCRIPTION }},
	},
	tags: [ 'autodocs' ],
	argTypes: {
		...WIDGET_BASE_ARG_TYPES,
		choices: {
			description: 'List of options: `[{ value, label, disabled? }]`.',
			control: 'object',
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
	},
	render: makeFGFWidgetRenderer(),
	args: {
		type: 'radio',
		label: 'Plan',
		helpText: 'Choose your subscription plan.',
		choices: PLAN_CHOICES,
		fields: [{ fieldName: 'plan', default: null, required: true }],
		modelValue: { plan: null },
		layout: 'two_columns',
		size: 'm',
		fieldErrors: {},
	},
};


export const Default = {};


const STATES_META = [
	{
		type: 'radio',
		label: 'Read only',
		choices: [{ value: 'free', label: 'Free' }, { value: 'pro', label: 'Pro' }],
		fields: [{ fieldName: 'read_only', default: 'pro', readonly: true }],
	},
	{
		type: 'radio',
		label: 'Notifications',
		helpText: 'How often would you like to be notified?',
		choices: [
			{ value: 'never', label: 'Never' },
			{ value: 'weekly', label: 'Weekly' },
			{ value: 'daily', label: 'Daily' },
		],
		fields: [{ fieldName: 'notifications', default: 'weekly' }],
	},
	{
		type: 'radio',
		label: 'Role',
		helpText: 'Disabled group example.',
		choices: [
			{ value: 'viewer', label: 'Viewer' },
			{ value: 'editor', label: 'Editor' },
		],
		fields: [{ fieldName: 'role', default: 'viewer', disabled: true }],
	},
];


export const States = makeFGFWidgetStatesStory({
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
validation messages. The label highlights in red and the message appears in a tooltip on the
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
