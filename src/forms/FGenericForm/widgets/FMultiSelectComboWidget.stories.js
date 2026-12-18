import { createLocalHandlers } from '../../select/requestHandlers/index.js';
import { WIDGET_BASE_ARG_TYPES, makeFGFWidgetRenderer } from '../sb.stuff.js';
import FSelectComboWidget from './FSelectComboWidget.vue';


const DESCRIPTION = `Set \`type: 'multiselect_combo'\` on an entry in [FGenericForm](?path=/docs/forms-form-composition-fgenericform--docs#selects-and-autocomplete).
It renders \`FMultiSelectCombo\` through \`FSelectComboWidget\` and stores an array of selected values.

Provide \`meta.requestHandler\` to search options and \`meta.requestCurrentHandler\` to resolve labels for an array of selected values.
For local options, use \`createLocalHandlers({ options, multiple: true })\`.`;

const handlers = createLocalHandlers({
	options: [
		{ value: 'berlin', label: 'Berlin' },
		{ value: 'lisbon', label: 'Lisbon' },
		{ value: 'paris', label: 'Paris' },
	],
	multiple: true,
});


export default {
	title: 'Forms/Form Composition/FGenericForm/Widgets/Built-in/FMultiSelectComboWidget',
	component: FSelectComboWidget,
	parameters: {
		layout: 'centered',
		docs: { description: { component: DESCRIPTION } },
	},
	tags: [ 'autodocs' ],
	argTypes: {
		...WIDGET_BASE_ARG_TYPES,
		requestHandler: {
			description: 'Loads matching options for the current search.',
			control: false,
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
		requestCurrentHandler: {
			description: 'Resolves the options for the selected values.',
			control: false,
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
	},
	render: makeFGFWidgetRenderer(),
	args: {
		type: 'multiselect_combo',
		label: 'Cities',
		helpText: 'Search and choose one or more cities.',
		...handlers,
		fields: [{ fieldName: 'city_ids' }],
		modelValue: { city_ids: ['berlin'] },
		layout: 'two_columns',
		size: 'm',
	},
};


export const Default = {};
