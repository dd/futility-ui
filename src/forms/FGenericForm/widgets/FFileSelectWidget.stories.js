import { WIDGET_BASE_ARG_TYPES, makeFGFWidgetRenderer } from '../sb.stuff.js';
import FFileSelectWidget from './FFileSelectWidget.vue';


export default {
	title: 'Forms/Form Composition/FGenericForm/Widgets/Built-in/FFileSelectWidget',
	component: FFileSelectWidget,
	parameters: {
		layout: 'centered',
		docs: { description: { component: 'Use `type: "file"` for a compact file picker or `type: "file_area"` for a drop area. Both store a `File[]` in the form model. See [FGenericForm](?path=/docs/forms-form-composition-fgenericform--docs#file-fields) for setup.' } },
	},
	tags: [ 'autodocs' ],
	argTypes: {
		...WIDGET_BASE_ARG_TYPES,
		accept: {
			description: 'Accepted file extensions or MIME types.',
			control: 'text',
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
		multiple: {
			description: 'Allows users to select several files.',
			control: 'boolean',
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
	},
	render: makeFGFWidgetRenderer(),
	args: {
		type: 'file',
		label: 'Document',
		helpText: 'Choose a PDF.',
		accept: '.pdf',
		multiple: false,
		fields: [{ fieldName: 'attachments' }],
		modelValue: { attachments: [] },
		layout: 'one_column',
		size: 'm',
	},
};


export const Default = {};


export const DropArea = {
	args: {
		type: 'file_area',
		label: 'Images',
		helpText: 'Drop images here or browse for files.',
		accept: 'image/*',
		multiple: true,
	},
};
