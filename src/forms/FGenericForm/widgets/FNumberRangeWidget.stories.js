import { WIDGET_BASE_ARG_TYPES, makeFGFWidgetRenderer } from '../sb.stuff.js';
import FRangeWidget from './FRangeWidget.vue';

const numberArgs = {
	type: 'number_range',
	label: 'Price range',
	fields: [
		{ fieldName: 'price_min', attrs: { min: 0, step: 0.01 } },
		{ fieldName: 'price_max', attrs: { min: 0, step: 0.01 } },
	],
	modelValue: { price_min: 0, price_max: '' },
};

export default {
	title: 'Forms/Form Composition/FGenericForm/Widgets/Built-in/FNumberRangeWidget',
	component: FRangeWidget,
	argTypes: { ...WIDGET_BASE_ARG_TYPES },
	render: makeFGFWidgetRenderer(),
	args: { layout: 'one_column', size: 'm', ...numberArgs },
};

export const Basic = {};

export const States = {
	args: {
		...numberArgs,
		fields: [
			{ ...numberArgs.fields[0], readonly: true },
			{ ...numberArgs.fields[1], disabled: true },
		],
		modelValue: { price_min: 10, price_max: 100 },
	},
};

export const Errors = {
	args: {
		modelValue: { price_min: 100, price_max: 10 },
		fieldErrors: { price_max: 'Maximum must be greater than or equal to minimum.' },
	},
};

export const BothFieldsError = {
	args: {
		modelValue: { price_min: 100, price_max: 10 },
		fieldErrors: {
			price_min: 'Minimum must be less than or equal to maximum.',
			price_max: 'Minimum must be less than or equal to maximum.',
		},
	},
};
