import { SIZE_CHOICES } from './constants.js';
import { isSelectValueEqual, serializeOptionValue } from './optionList.js';

export const comboProps = {
	/** Loads a page for `(query, page, { signal })`. Returns `{ options, hasNext }`, or `null` to hide the list. Page numbering starts at 1. */
	requestHandler: { type: Function, required: true },
	/**
	 * Restores the labels of selected options. For single selection it receives a value and returns an option or `null`.
	 * For multiple selection it receives an array of values with unknown labels and returns an array of the options it found.
	 * In both cases the second argument is `{ signal }`.
	 */
	requestCurrentHandler: Function,
	/** Alternative ID of the search field. If `id` is set, it takes precedence. */
	filterInputID: String,
	/** ID of the search field. Lets you link it with an external `<label for>`. */
	id: String,
	/** Field name used when submitting the HTML form. */
	name: String,
	/** ID of the HTML form the field is associated with. */
	form: String,
	/** Requires choosing an option to submit the form and hides the clear button. */
	required: Boolean,
	/** Shows the clear button for an optional field with a selection. */
	showClearButton: { type: Boolean, default: true },
	/** Disables the field and excludes its value from form submission. */
	disabled: Boolean,
	/** Keeps the field focusable and prevents changes to its value. */
	readonly: Boolean,
	/** Applies the error styling to the field. */
	error: Boolean,
	/** Hint shown in the closed field while nothing is selected. */
	placeholderLabel: { type: String, default: 'Select…' },
	/** Hint shown in the empty search field when the list opens. */
	placeholderFilter: { type: String, default: 'Search…' },
	/** Field size. */
	size: { type: String, default: 'm', validator: value => SIZE_CHOICES.includes(value) },
	/** Overrides interface texts. Supported keys: `noOptions`, `loading`, `requestError`, `retry`, `loadMore`, `clearButtonAriaLabel` and `clearButtonTitle`. */
	texts: { type: Object, default: () => ({}) },
	/** Additional CSS classes for the dropdown panel. */
	dropdownClass: [String, Array, Object],
	/** CSS selector or DOM element to mount the panel into. Defaults to `body`. */
	teleportTo: { type: [String, Object], default: 'body' },
	/** Value comparison function. Used to determine the selected row and to merge pages. */
	isValueEqual: { type: Function, default: isSelectValueEqual },
	/** Converts the selected value to a string for the HTML form. Objects are submitted as JSON by default. */
	serializeValue: {
		type: Function,
		default: serializeOptionValue,
	},
};
