import { computed, toValue } from 'vue';


/**
 * Selection operations over the widget's writable model, without a second copy.
 * Missing options remain in the model but are omitted from selectedOptions.
 * Disabled-state checks, popup state and focus belong to the calling widget.
 *
 * @param {import('vue').Ref<unknown>} value Writable model (defineModel, ref or writable computed).
 * @param {Object} config
 * @param {Array|import('vue').Ref|Function} config.optionList Flat options in display order.
 * @param {boolean|import('vue').Ref|Function} [config.multiple=false] Whether the model is an array.
 * @param {Function} [config.isValueEqual=Object.is] Equality of option values.
 * @param {Function} [config.isEmptyValue] Identifies an absent single value; defaults to null/undefined.
 */
export function useSelectionModel(value, config = {}) {
	const multiple = computed(() => Boolean(toValue(config.multiple)));
	const options = computed(() => toValue(config.optionList) ?? []);
	const isValueEqual = config.isValueEqual ?? Object.is;
	const isEmptyValue = config.isEmptyValue ?? ((value) => value == null);

	const selectedValues = computed(() => multiple.value
		? (Array.isArray(value.value) ? value.value : [])
		: (isEmptyValue(value.value) ? [] : [ value.value ])
	);
	const selectedOptions = computed(() => selectedValues.value
		.map((selectedValue) => options.value.find((option) => isValueEqual(option.value, selectedValue)))
		.filter((option) => option !== undefined)
	);

	const isSelected = (option) => selectedValues.value.some((selectedValue) =>
		isValueEqual(selectedValue, option.value)
	);

	const requireMultiple = () => {
		if (!multiple.value) throw new TypeError('add, remove and toggle require multiple selection');
	};

	/** Replaces the selection with one option; does not toggle an existing selection. */
	const select = (option) => {
		value.value = multiple.value ? [ option.value ] : option.value;
	};

	/** Adds an option once, preserving model order and replacing the array. */
	const add = (option) => {
		requireMultiple();
		if (!isSelected(option)) value.value = [ ...selectedValues.value, option.value ];
	};

	/** Removes matching values without mutating the caller's array. */
	const remove = (option) => {
		requireMultiple();
		if (isSelected(option)) {
			value.value = selectedValues.value.filter((selectedValue) => !isValueEqual(selectedValue, option.value));
		}
	};

	const toggle = (option) => {
		requireMultiple();
		if (isSelected(option)) remove(option);
		else add(option);
	};

	const clear = () => {
		value.value = multiple.value ? [] : null;
	};

	return { selectedValues, selectedOptions, isSelected, select, add, remove, toggle, clear };
}
