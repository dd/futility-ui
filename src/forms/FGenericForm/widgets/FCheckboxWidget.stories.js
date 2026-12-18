import { WIDGET_BASE_ARG_TYPES, makeFGFWidgetRenderer, makeFGFWidgetManyRenderer, makeFGFWidgetStatesStory } from '../sb.stuff.js';
import { DEFAULT_WIDGETS } from '../constants.js';
import FCheckboxWidgetComponent from './FCheckboxWidget.vue';
import { getFormDefaults } from '../utils';


const DEFAULT_DESCRIPTION = `\`FCheckboxWidget\` is the built-in widget for \`type: 'checkbox'\`.

By default the label is rendered in \`FFormRow\`'s \`#label\` slot, aligning the checkbox
with other form fields in a two-column layout. Set \`meta.labelLayout\` to \`"control_first"\`
or \`"label_first"\` to switch to an inline \`FControlLabel\` instead.

Field-level flags \`disabled\`, \`required\`, and per-field \`fieldErrors\` are forwarded
automatically from the meta.

### Basic usage

Select this widget through the metadata on [FGenericForm](?path=/docs/forms-form-composition-fgenericform--docs).

\`\`\`js
import { ref } from 'vue';
import { FGenericForm } from 'futility-ui/forms/generic';

const meta = [{
	type: 'checkbox',
	label: 'Accept terms',
	fields: [{ fieldName: 'accepted' }],
}];
const formData = ref({ accepted: false });
\`\`\`

\`\`\`html
<FGenericForm v-model="formData" :meta="meta" />
\`\`\``;


export default {
	title: 'Forms/Form Composition/FGenericForm/Widgets/Built-in/FCheckboxWidget',
	component: FCheckboxWidgetComponent,
	parameters: {
		layout: 'centered',
		docs: { description: { component: DEFAULT_DESCRIPTION }},
	},
	tags: [ 'autodocs' ],
	argTypes: {
		...WIDGET_BASE_ARG_TYPES,
		labelLayout: {
			description: 'Inline label layout via `FControlLabel`. Omit to use `FFormRow`\'s label slot.',
			options: [undefined, 'control_first', 'label_first'],
			control: 'select',
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
	},
	render: makeFGFWidgetRenderer(),
	args: {
		type: 'checkbox',
		label: 'Accept terms',
		helpText: 'Required to continue.',
		fields: [{ fieldName: 'accept_terms', default: false, required: true }],
		modelValue: { accept_terms: false },
		layout: 'two_columns',
		size: 'm',
		fieldErrors: {},
	},
};


export const Default = {};


const STATES_DESCRIPTION = `Compare the read-only field with the other field configurations. It stays focusable and keeps its submitted value.`;

const STATES_META = [
	{
		type: 'checkbox',
		label: 'Read only',
		fields: [{ fieldName: 'read_only', default: true, readonly: true }],
	},
	{
		type: 'checkbox',
		label: 'Email notifications',
		helpText: 'Receive product and billing updates.',
		fields: [{ fieldName: 'notifications', default: false }],
	},
	{
		type: 'checkbox',
		label: 'Team access',
		helpText: 'Disabled checkbox example.',
		fields: [{ fieldName: 'team_access', default: true, disabled: true }],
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
validation messages. The label highlights in red and the message appears in a tooltip on the
error icon next to the input.`;

export const Errors = {
	parameters: {
		docs: { description: { story: ERRORS_DESCRIPTION }},
	},
	args: {
		fieldErrors: {
			accept_terms: 'You must accept the terms to continue.',
		},
	},
};


const LAYOUTS_DESCRIPTION = `By default (\`labelLayout\` not set) the label is placed in
\`FFormRow\`'s \`#label\` slot - the checkbox sits in the right column alongside text inputs.

Set \`meta.labelLayout\` to \`"control_first"\` or \`"label_first"\` to render the label
inline via \`FControlLabel\`, with the checkbox and label side by side.

> **Note:** when \`labelLayout: "label_first"\` is used inside a two-column \`FFormRow\`,
> the inline label width is governed by the same \`--spacing-formrow-label\` CSS custom property
> that [FFormRow](?path=/docs/forms-form-composition-fformrow--docs) uses for its own label column - so the two
> stay visually aligned.`;

const LAYOUTS_META = [
	{
		type: 'checkbox',
		label: 'Row label',
		helpText: 'Default - label in FFormRow slot.',
		fields: [{ fieldName: 'row_label', default: false }],
	},
	{
		type: 'checkbox',
		label: 'Control first',
		helpText: 'labelLayout: "control_first" - label inline via FControlLabel.',
		labelLayout: 'control_first',
		fields: [{ fieldName: 'control_first', default: false }],
	},
	{
		type: 'checkbox',
		label: 'Label first',
		helpText: 'labelLayout: "label_first" - label inline via FControlLabel.',
		labelLayout: 'label_first',
		fields: [{ fieldName: 'label_first', default: false }],
	},
];


export const Layouts = {
	parameters: {
		docs: { description: { story: LAYOUTS_DESCRIPTION }},
	},
	render: makeFGFWidgetManyRenderer(),
	argTypes: {
		meta: { control: false },
		modelValue: { control: false },
	},
	args: {
		meta: LAYOUTS_META,
		modelValue: getFormDefaults(LAYOUTS_META, DEFAULT_WIDGETS),
	},
};
