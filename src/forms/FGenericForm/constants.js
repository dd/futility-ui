import { defineAsyncComponent } from 'vue';
import { isSelectValueEqual } from '../../select-kit/optionList.js';

const FInputWidget = defineAsyncComponent(() => import('./widgets/FInputWidget.vue'));
const FRangeWidget = defineAsyncComponent(() => import('./widgets/FRangeWidget.vue'));
const FCheckboxWidget = defineAsyncComponent(() => import('./widgets/FCheckboxWidget.vue'));
const FRadioButtonWidget = defineAsyncComponent(() => import('./widgets/FRadioButtonWidget.vue'));
const FSwitchWidget = defineAsyncComponent(() => import('./widgets/FSwitchWidget.vue'));
const FSelectWidget = defineAsyncComponent(() => import('./widgets/FSelectWidget.vue'));
const FSelectComboWidget = defineAsyncComponent(() => import('./widgets/FSelectComboWidget.vue'));
const FInputAutocompleteWidget = defineAsyncComponent(() => import('./widgets/FInputAutocompleteWidget.vue'));
const FTagInputWidget = defineAsyncComponent(() => import('./widgets/FTagInputWidget.vue'));
const FTagPanelWidget = defineAsyncComponent(() => import('./widgets/FTagPanelWidget.vue'));
const FTagFilterWidget = defineAsyncComponent(() => import('./widgets/FTagFilterWidget.vue'));
const FFileSelectWidget = defineAsyncComponent(() => import('./widgets/FFileSelectWidget.vue'));
const FTextareaWidget = defineAsyncComponent(() => import('./widgets/FTextareaWidget.vue'));
const FNumberPickerWidget = defineAsyncComponent(() => import('./widgets/FNumberPickerWidget.vue'));


export const LAYOUT_CHOICES = [
	'auto',
	'one_column',
	'two_columns',
];

export const SIZE_CHOICES = [
	// '3xs',
	// '2xs',
	// 'xs',
	's',
	'm',
	// 'l',
	'xl',
];

/**
 * Meta types that FInputWidget can handle.
 * Each maps to a native HTML input type.
 */
export const INPUT_WIDGET_TYPES = Object.freeze([
	'text',
	'search',
	'url',
	'tel',
	'email',
	'number',
	'password',
	'date',
	'time',
	'datetime-local',
	'month',
	'week',
]);


const INPUT_WIDGETS = INPUT_WIDGET_TYPES.reduce((acc, type) => {
	acc[type] = {
		component: FInputWidget,
		normalize: (value, field) => field?.allowNull ? (value ?? null) : (value ?? ''),
	};
	return acc;
}, {});

const normalizeRangeValue = (value, field) => value == null || value === ''
	? (field?.allowNull ? null : '')
	: value;

const RANGE_WIDGETS = {
	number_range: {
		component: FRangeWidget,
		normalize: normalizeRangeValue,
	},
	date_range: {
		component: FRangeWidget,
		normalize: normalizeRangeValue,
	},
};

const CHECKBOX_WIDGETS = {
	checkbox: {
		component: FCheckboxWidget,
		normalize: (value, field) => field?.allowNull ? (value ?? null) : (value ?? false),
	},
};

const RADIO_WIDGETS = {
	radio: {
		component: FRadioButtonWidget,
		normalize: (value, field) => value ?? null,
	},
};

const SWITCH_WIDGETS = {
	switch: {
		component: FSwitchWidget,
		normalize: (value, field) => field?.allowNull ? (value ?? null) : (value ?? false),
	},
};

const normalizeSelection = (value) => Array.isArray(value) ? value : [];

const isSameSelection = (current, original, field) => {
	const isEqual = field?.attrs?.isValueEqual ?? isSelectValueEqual;
	return current.length === original.length && current.every((value, index) => isEqual(value, original[index]));
};

const SELECT_WIDGETS = {
	select: {
		component: FSelectWidget,
		normalize: (value) => value ?? null,
	},
	multiselect: {
		component: FSelectWidget,
		normalize: normalizeSelection,
		isEqual: isSameSelection,
	},
	select_combo: {
		component: FSelectComboWidget,
		normalize: (value) => value ?? null,
	},
	multiselect_combo: {
		component: FSelectComboWidget,
		normalize: normalizeSelection,
		isEqual: isSameSelection,
	},
	tags: {
		component: FTagInputWidget,
		normalize: normalizeSelection,
		isEqual: isSameSelection,
	},
	tag_panel: {
		component: FTagPanelWidget,
		normalize: normalizeSelection,
		isEqual: isSameSelection,
	},
	input_autocomplete: {
		component: FInputAutocompleteWidget,
		normalize: (value, field) => field?.allowNull ? (value ?? null) : (value ?? ''),
	},
};

const TEXTAREA_WIDGETS = {
	textarea: {
		component: FTextareaWidget,
		normalize: (value, field) => field?.allowNull ? (value ?? null) : (value ?? ''),
	},
};

const NUMBER_PICKER_WIDGETS = {
	number_picker: {
		component: FNumberPickerWidget,
		normalize: (value, field) => field?.allowNull ? (value ?? null) : (value ?? 0),
	},
};

const FILE_WIDGET = {
	component: FFileSelectWidget,
	normalize: normalizeSelection,
	// Compare actual File objects. Different files can share the same metadata.
	isEqual: (current, original) => current.length === original.length
		&& current.every((file, index) => file === original[index]),
};

/**
 * Built-in widget registry.
 * type → { component, normalize?, isEqual? }
 *
 * All text/date/number inputs share FInputWidget.
 * The widget reads meta.type to set the correct HTML input type.
 */
export const DEFAULT_WIDGETS = {
	...INPUT_WIDGETS,
	...RANGE_WIDGETS,
	...CHECKBOX_WIDGETS,
	...RADIO_WIDGETS,
	...SWITCH_WIDGETS,
	...SELECT_WIDGETS,
	tag_filter: {
		component: FTagFilterWidget,
		normalize: (value, field) => value ?? field?.default ?? null,
		isEqual: (current, original, field) => Array.isArray(current) && Array.isArray(original)
			? isSameSelection(current, original, field)
			: current === original,
	},
	...TEXTAREA_WIDGETS,
	...NUMBER_PICKER_WIDGETS,
	file: { ...FILE_WIDGET },
	file_area: { ...FILE_WIDGET },
};
