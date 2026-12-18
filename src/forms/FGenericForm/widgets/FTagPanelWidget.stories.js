import { WIDGET_BASE_ARG_TYPES, makeFGFWidgetRenderer } from '../sb.stuff.js';
import FTagPanelWidget from './FTagPanelWidget.vue';

export default {
	title: 'Forms/Form Composition/FGenericForm/Widgets/Built-in/FTagPanelWidget',
	component: FTagPanelWidget,
	argTypes: {
		...WIDGET_BASE_ARG_TYPES,
		choices: {
			description: 'The available tag options and groups.',
			control: 'object',
			table: { category: 'Story settings', subcategory: 'Field metadata' },
		},
	},
	render: makeFGFWidgetRenderer(),
	args: {
		type: 'tag_panel',
		label: 'Order statuses',
		helpText: 'Choose any number of statuses.',
		choices: [
			{ value: 'draft', label: 'Draft' },
			{ value: 'processing', label: 'Processing', color: 'blue' },
			{
				label: 'Needs attention',
				color: 'red',
				options: [
					{ value: 'blocked', label: 'Blocked' },
					{ value: 'review', label: 'Awaiting review', color: 'yellow' },
				],
			},
		],
		fields: [{ fieldName: 'statuses', attrs: { maxVisiblePx: null } }],
		modelValue: { statuses: ['processing'] },
		layout: 'one_column',
		size: 'm',
	},
};

export const Basic = {};

export const Error = {
	args: { fieldErrors: { statuses: 'Choose a different status.' } },
};

export const ReadOnly = {
	args: { fields: [{ fieldName: 'statuses', readonly: true, attrs: { maxVisiblePx: null } }] },
};
