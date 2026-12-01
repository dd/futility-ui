import { SIZE_CHOICES } from './constants.js';
import { isSelectValueEqual } from './optionList.js';

export const comboProps = {
	/** Loads a page using (query, page, { signal }). */
	requestHandler: { type: Function, required: true },
	/** Resolves the labels of externally selected values. */
	requestCurrentHandler: Function,
	/** Legacy alias for the search input ID. */
	filterInputID: String,
	id: String,
	name: String,
	form: String,
	required: Boolean,
	disabled: Boolean,
	error: Boolean,
	placeholderLabel: { type: String, default: 'Select…' },
	placeholderFilter: { type: String, default: 'Search…' },
	size: { type: String, default: 'm', validator: value => SIZE_CHOICES.includes(value) },
	texts: { type: Object, default: () => ({}) },
	dropdownClass: [String, Array, Object],
	teleportTo: { type: [String, Object], default: 'body' },
	isValueEqual: { type: Function, default: isSelectValueEqual },
	serializeValue: {
		type: Function,
		default: value => typeof value === 'object' ? JSON.stringify(value) : String(value),
	},
};
