import { WIDGET_BASE_ARG_TYPES, makeFGFWidgetRenderer } from '../sb.stuff.js';
import FSelectWidget from './FSelectWidget.vue';


const DESCRIPTION = `Set \`type: 'multiselect'\` on an entry in [FGenericForm](?path=/docs/forms-form-composition-fgenericform--docs#selects-and-autocomplete).
It renders \`FMultiSelect\` through \`FSelectWidget\` and stores an array of selected values.

Supply \`meta.choices\` as an array of options with \`value\` and \`label\`.`;


export default {
	title: 'Forms/Form Composition/FGenericForm/Widgets/Built-in/FMultiSelectWidget',
	component: FSelectWidget,
	parameters: {
		layout: 'centered',
		docs: { description: { component: DESCRIPTION } },
	},
	tags: [ 'autodocs' ],
	argTypes: {
		...WIDGET_BASE_ARG_TYPES,
		choices: {
			description: 'Options available for selection.',
			control: 'object',
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
	},
	render: makeFGFWidgetRenderer(),
	args: {
		type: 'multiselect',
		label: 'Plans',
		helpText: 'Choose one or more plans.',
		choices: [
			{ value: 'free', label: 'Free' },
			{ value: 'pro', label: 'Pro' },
			{ value: 'enterprise', label: 'Enterprise' },
		],
		fields: [{ fieldName: 'plans' }],
		modelValue: { plans: ['free'] },
		layout: 'two_columns',
		size: 'm',
	},
};


export const Default = {};
