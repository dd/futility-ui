import { WIDGET_BASE_ARG_TYPES, makeFGFWidgetRenderer, makeFGFWidgetManyRenderer, makeFGFWidgetStatesStory } from '../sb.stuff.js';
import FInputWidgetComponent from './FInputWidget.vue';
import { getFormDefaults } from '../utils';
import { INPUT_WIDGET_TYPES, DEFAULT_WIDGETS } from '../constants.js';


const _types = INPUT_WIDGET_TYPES.map(t => `\`${t}\``);
const _typeList = _types.slice(0, -1).join(', ') + ', and ' + _types.at(-1);

const DEFAULT_DESCRIPTION = `\`FInputWidget\` handles all text-like input types registered in
\`DEFAULT_WIDGETS\`: ${_typeList}.

The meta type \`'string'\` is normalised to \`'text'\` internally - use \`type: 'text'\` in your
field meta. Field-level flags \`disabled\`, \`readonly\`, \`required\`, and per-field \`errors\`
are all passed through field meta and routed automatically to each widget.

### Basic usage

Select this widget through the metadata on [FGenericForm](?path=/docs/forms-form-composition-fgenericform--docs).

\`\`\`js
import { ref } from 'vue';
import { FGenericForm } from 'futility-ui/forms/generic';

const meta = [{
	type: 'text',
	label: 'Display name',
	fields: [{ fieldName: 'displayName' }],
}];
const formData = ref({ displayName: '' });
\`\`\`

\`\`\`html
<FGenericForm v-model="formData" :meta="meta" />
\`\`\``;


export default {
	title: 'Forms/Form Composition/FGenericForm/Widgets/Built-in/FInputWidget',
	component: FInputWidgetComponent,
	parameters: {
		layout: 'centered',
		docs: { description: { component: DEFAULT_DESCRIPTION }},
	},
	tags: [ 'autodocs' ],
	argTypes: {
		...WIDGET_BASE_ARG_TYPES,
		type: {
			description: 'Input type.',
			options: INPUT_WIDGET_TYPES,
			control: 'select',
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
	},
	render: makeFGFWidgetRenderer(),
	args: {
		type: 'text',
		label: 'Text',
		helpText: 'Regular input field',
		fields: [{ fieldName: 'f_text', default: '', attrs: { placeholder: 'Enter text...' } }],
		modelValue: { f_text: '' },
		layout: 'two_columns',
		size: 'm',
		fieldErrors: {},
	},
};


export const Default = {};


const STATES_DESCRIPTION = `Field-level \`disabled\` and \`readonly\` flags come from the
metadata and are forwarded to the widget automatically.`;

const STATES_META = [
	{
		label: "text",
		type: "text",
		fields: [{ fieldName: 'f_text', default: '' }],
		helpText: 'Default field',
	},
	{
		label: "search",
		type: "search",
		fields: [{ fieldName: 'f_search', default: '', disabled: true }],
		helpText: 'Disabled field',
	},
	{
		label: "url",
		type: "url",
		fields: [{ fieldName: 'f_url', default: '', readonly: true }],
		helpText: 'Read-only field',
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
		modelValue: {
			f_text: "Some text",
			f_search: "Search query",
			f_url: "https://github.com",
		},
	},
});


const ERRORS_DESCRIPTION = `Pass a \`fieldErrors\` object keyed by \`fieldName\` to surface
validation messages. The input highlights in red, the label turns red, and the message appears
in a tooltip on the error icon.`;


export const Errors = {
	parameters: {
		docs: { description: { story: ERRORS_DESCRIPTION }},
	},
	args: {
		fieldErrors: {
			f_text: 'Required field.',
		},
	},
};


const TYPES_META = INPUT_WIDGET_TYPES.map(type => ({
	type,
	label: type,
	fields: [{
		fieldName: `f_${type.replace(/-/g, '_')}`,
		default: type === 'number' ? null : '',
	}],
}));


export const Types = {
	render: makeFGFWidgetManyRenderer(),
	argTypes: {
		meta: { control: false },
		modelValue: { control: false },
	},
	args: {
		meta: TYPES_META,
		modelValue: getFormDefaults(TYPES_META, DEFAULT_WIDGETS),
	},
};
