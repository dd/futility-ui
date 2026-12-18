import { DEFAULT_WIDGETS } from './constants.js';

const DEFAULT_NORMALIZERS = {
	string: (value) => {
		if (value === undefined || value === null || value === '') return '';
		return value;
	},
};

function getWidget(widgets, type) {
	return widgets?.[type] ?? DEFAULT_WIDGETS[type];
}

function getNormalize(widget, type) {
	if (widget?.normalize) return widget.normalize;
	if (DEFAULT_NORMALIZERS[type]) return DEFAULT_NORMALIZERS[type];
	return (value) => value ?? null;
}

/**
 * Extract default values from form meta.
 *
 * If a field has an explicit `default` key, that value is used without normalization.
 * Array defaults are copied so editing the selection cannot modify the metadata.
 * If `default` is absent, the widget's normalize function is called with
 * `undefined` to derive a type-appropriate empty value (e.g. '' for text,
 * false for checkbox). This way a text field without an explicit default
 * never starts as null unless allowNull is true.
 *
 * @param {Array} meta - Form field metadata array
 * @param {Object} [widgets] - Overrides for built-in widgets, including optional normalize functions
 * @returns {Object} Object with fieldName: default_value pairs
 */
export function getFormDefaults(meta, widgets) {
	const defaults = {};
	for (const entry of meta) {
		const normalize = getNormalize(getWidget(widgets, entry.type), entry.type);
		for (const field of entry.fields) {
			if ('default' in field) {
				defaults[field.fieldName] = Array.isArray(field.default) ? [...field.default] : field.default;
			} else {
				defaults[field.fieldName] = normalize(undefined, field, entry);
			}
		}
	}
	return defaults;
}

/**
 * Get diff between current data and original data, respecting widget normalization and equality.
 * Only returns fields whose normalized values differ. Preserve explicit current values,
 * using the normalized empty value when a changed field is missing from current data.
 * @param {Array} meta - Form field metadata array
 * @param {Object} currentData - Current form data
 * @param {Object} originalData - Original/reference form data
 * @param {Object} [widgets] - Overrides for built-in widgets, including optional normalize and isEqual functions
 * @returns {Object} Object containing only changed fieldName: value pairs
 */
export function getDiff(meta, currentData, originalData, widgets) {
	const diff = {};
	for (const entry of meta) {
		const widget = getWidget(widgets, entry.type);
		const normalize = getNormalize(widget, entry.type);
		const isEqual = widget?.isEqual;
		for (const field of entry.fields) {
			const currentValue = currentData?.[field.fieldName];
			const current = normalize(currentValue, field, entry);
			const original = normalize(originalData?.[field.fieldName], field, entry);
			if (isEqual ? !isEqual(current, original, field, entry) : current !== original) {
				diff[field.fieldName] = currentValue === undefined ? current : currentValue;
			}
		}
	}
	return diff;
}

/**
 * Get data suitable for query parameters - only values that differ from defaults.
 * @param {Array} meta - Form field metadata array
 * @param {Object} currentData - Current form data
 * @param {Object} [widgets] - Overrides for built-in widgets
 * @returns {Object} Object containing only non-default fieldName: value pairs
 */
export function getDataForQuery(meta, currentData, widgets) {
	return getDiff(meta, currentData, getFormDefaults(meta, widgets), widgets);
}
