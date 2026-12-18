import { WIDGET_BASE_ARG_TYPES, makeFGFWidgetRenderer } from '../sb.stuff.js';
import FTagInputWidget from './FTagInputWidget.vue';


export default {
	title: 'Forms/Form Composition/FGenericForm/Widgets/Built-in/FTagInputWidget',
	component: FTagInputWidget,
	parameters: {
		layout: 'centered',
		docs: { description: { component: 'Use `type: "tags"` for an array of tag values. Supply `meta.choices` for local suggestions and set `meta.allowCreate` to control whether users can create tags. See [FGenericForm](?path=/docs/forms-form-composition-fgenericform--docs#selects-and-autocomplete) for setup.' } },
	},
	tags: [ 'autodocs' ],
	argTypes: {
		...WIDGET_BASE_ARG_TYPES,
		choices: {
			description: 'Local tag suggestions.',
			control: 'object',
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
		allowCreate: {
			description: 'Allows users to add tags beyond the suggestions.',
			control: 'boolean',
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
	},
	render: makeFGFWidgetRenderer(),
	args: {
		type: 'tags',
		label: 'Topics',
		helpText: 'Choose a suggestion or press Enter to add a new tag.',
		choices: [
			{ value: 'design', label: 'Design' },
			{ value: 'frontend', label: 'Frontend' },
			{ value: 'testing', label: 'Testing' },
		],
		allowCreate: true,
		fields: [{ fieldName: 'topics' }],
		modelValue: { topics: ['design'] },
		layout: 'one_column',
		size: 'm',
	},
};


export const Default = {};
