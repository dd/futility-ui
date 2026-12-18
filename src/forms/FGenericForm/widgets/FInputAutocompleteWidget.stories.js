import { createLocalHandlers } from '../../select/requestHandlers/index.js';
import { WIDGET_BASE_ARG_TYPES, makeFGFWidgetRenderer } from '../sb.stuff.js';
import FInputAutocompleteWidget from './FInputAutocompleteWidget.vue';


const { requestHandler } = createLocalHandlers({
	options: [
		{ value: 'berlin', label: 'Berlin' },
		{ value: 'lisbon', label: 'Lisbon' },
		{ value: 'paris', label: 'Paris' },
	],
});


export default {
	title: 'Forms/Form Composition/FGenericForm/Widgets/Built-in/FInputAutocompleteWidget',
	component: FInputAutocompleteWidget,
	parameters: {
		layout: 'centered',
		docs: { description: { component: 'Use `type: "input_autocomplete"` and provide `meta.requestHandler` for suggestions. The form stores editable text. See [FGenericForm](?path=/docs/forms-form-composition-fgenericform--docs#selects-and-autocomplete) for setup.' } },
	},
	tags: [ 'autodocs' ],
	argTypes: {
		...WIDGET_BASE_ARG_TYPES,
		requestHandler: {
			description: 'Loads the suggestions for the current query.',
			control: false,
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
	},
	render: makeFGFWidgetRenderer(),
	args: {
		type: 'input_autocomplete',
		label: 'City name',
		helpText: 'Choose a suggestion or enter your own city.',
		requestHandler,
		fields: [{ fieldName: 'city', attrs: { placeholder: 'Try Ber' } }],
		modelValue: { city: '' },
		layout: 'one_column',
		size: 'm',
	},
};


export const Default = {};
