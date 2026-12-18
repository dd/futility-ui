import { WIDGET_BASE_ARG_TYPES, makeFGFWidgetRenderer } from '../sb.stuff.js';
import FRangeWidget from './FRangeWidget.vue';

export default {
	title: 'Forms/Form Composition/FGenericForm/Widgets/Built-in/FDateRangeWidget',
	component: FRangeWidget,
	argTypes: { ...WIDGET_BASE_ARG_TYPES },
	render: makeFGFWidgetRenderer(),
	args: {
		type: 'date_range',
		label: 'Created',
		fields: [{ fieldName: 'created_from' }, { fieldName: 'created_to' }],
		modelValue: { created_from: '', created_to: '2026-12-31' },
		layout: 'one_column',
		size: 'm',
	},
};

export const Basic = {};

export const States = {
	args: {
		fields: [
			{ fieldName: 'created_from', readonly: true },
			{ fieldName: 'created_to', disabled: true },
		],
		modelValue: { created_from: '2026-12-01', created_to: '2026-12-31' },
	},
};

export const Errors = {
	args: {
		modelValue: { created_from: '2026-12-31', created_to: '2026-12-01' },
		fieldErrors: { created_to: 'End date must be on or after the start date.' },
	},
};

export const BothFieldsError = {
	args: {
		modelValue: { created_from: '2026-12-31', created_to: '2026-12-01' },
		fieldErrors: {
			created_from: 'Start date must be on or before the end date.',
			created_to: 'Start date must be on or before the end date.',
		},
	},
};
