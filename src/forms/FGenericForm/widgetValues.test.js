import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_WIDGETS } from './constants.js';
import { getDataForQuery, getDiff, getFormDefaults } from './utils.js';

const document = new File(['document'], 'document.txt');
const image = new File(['image'], 'image.png');

const singleFieldCases = [
	['text', '', 'Title'],
	['search', '', 'Order'],
	['url', '', 'https://example.test'],
	['tel', '', '+123456789'],
	['email', '', 'orders@example.test'],
	['number', '', 0],
	['password', '', 'example-password'],
	['date', '', '2026-12-18'],
	['time', '', '12:30'],
	['datetime-local', '', '2026-12-18T12:30'],
	['month', '', '2026-12'],
	['week', '', '2026-W51'],
	['checkbox', false, true],
	['radio', null, false],
	['switch', false, true],
	['select', null, 0],
	['select_combo', null, 0],
	['multiselect', [], [0, 2]],
	['multiselect_combo', [], [0, 2]],
	['tags', [], ['blue', 'green']],
	['tag_panel', [], ['draft', 'blocked']],
	['input_autocomplete', '', 'London'],
	['textarea', '', 'Notes'],
	['number_picker', 0, 5],
	['file', [], [document]],
	['file_area', [], [image]],
];

const cases = [
	...singleFieldCases.map(([type, empty, selected]) => ({
		type, defaults: { value: empty }, changed: { value: selected },
	})),
	{
		type: 'number_range',
		defaults: { price_min: '', price_max: '' },
		changed: { price_min: 0, price_max: 100 },
	},
	{
		type: 'date_range',
		defaults: { created_from: '', created_to: '' },
		changed: { created_from: '2026-12-01', created_to: '2026-12-31' },
	},
	{
		type: 'tag_filter',
		defaults: { statuses: [], exclude_statuses: false },
		changed: { statuses: ['draft'], exclude_statuses: true },
	},
];

function metadata(type, data) {
	return [{ type, fields: Object.keys(data).map(fieldName => ({ fieldName })) }];
}

// Guard against adding a built-in widget without checking its helper contract.
test('the helper scenarios cover every built-in widget type', () => {
	assert.deepEqual(cases.map(scenario => scenario.type).sort(), Object.keys(DEFAULT_WIDGETS).sort());
});

for (const { type, defaults, changed } of cases) {
	const meta = metadata(type, defaults);

	// Each widget initializes the expected model shape and compares default values consistently.
	test(type + ' initializes and compares its defaults', () => {
		assert.deepEqual(getFormDefaults(meta), defaults);
		assert.deepEqual(getFormDefaults(meta, DEFAULT_WIDGETS), defaults);
		assert.deepEqual(getDiff(meta, defaults, getFormDefaults(meta)), {});
		assert.deepEqual(getDataForQuery(meta, defaults), {});
	});

	// Changes retain their original values, including empty arrays, empty strings, zero and false.
	test(type + ' keeps changed and cleared values in diffs and queries', () => {
		assert.deepEqual(getDiff(meta, changed, defaults), changed);
		assert.deepEqual(getDiff(meta, defaults, changed), defaults);
		assert.deepEqual(getDataForQuery(meta, changed), changed);

		const explicitMeta = [{ type, fields: Object.entries(changed).map(([fieldName, value]) => ({
			fieldName, default: value,
		})) }];
		assert.deepEqual(getFormDefaults(explicitMeta), changed);
		assert.deepEqual(getDataForQuery(explicitMeta, changed), {});
		assert.deepEqual(getDataForQuery(explicitMeta, defaults), defaults);
	});
}

// A filter is a multi-field widget: mode changes and selection changes are independent.
test('tag filter compares selection and exclusion mode separately', () => {
	const meta = metadata('tag_filter', { statuses: [], exclude: false });
	const original = { statuses: ['draft'], exclude: true };
	assert.deepEqual(getDiff(meta, { statuses: ['draft'], exclude: false }, original), { exclude: false });
	assert.deepEqual(getDiff(meta, { statuses: [], exclude: true }, original), { statuses: [] });
	assert.deepEqual(getDataForQuery(meta, { statuses: ['draft'], exclude: false }), { statuses: ['draft'] });
	assert.deepEqual(getDataForQuery(meta, { statuses: [], exclude: true }), { exclude: true });
});

// Nullable text-like inputs treat the native cleared string as the same empty value as null.
test('nullable inputs omit empty values from a filter request', () => {
	const types = ['text', 'number', 'date', 'input_autocomplete', 'textarea', 'number_picker'];
	const meta = types.map(type => ({ type, fields: [{ fieldName: type, allowNull: true }] }));
	const defaults = Object.fromEntries(types.map(type => [type, null]));
	const cleared = Object.fromEntries(types.map(type => [type, '']));
	assert.deepEqual(getFormDefaults(meta), defaults);
	assert.deepEqual(getDataForQuery(meta, cleared), {});
	assert.deepEqual(getDiff(meta, cleared, defaults), {});
	assert.deepEqual(getDiff(meta, { number: 0, number_picker: 0 }, defaults), { number: 0, number_picker: 0 });
});

// A nullable checkbox or switch distinguishes false from its null default.
test('nullable boolean fields preserve false and null changes', () => {
	const meta = ['checkbox', 'switch'].map(type => ({ type, fields: [{ fieldName: type, allowNull: true }] }));
	const defaults = { checkbox: null, switch: null };
	const unchecked = { checkbox: false, switch: false };
	assert.deepEqual(getFormDefaults(meta), defaults);
	assert.deepEqual(getDataForQuery(meta, unchecked), unchecked);
	assert.deepEqual(getDiff(meta, defaults, unchecked), defaults);
});

// A configured legacy empty option is the default when no field default is supplied.
test('static select respects the configured empty option and explicit null', () => {
	const meta = [{ type: 'select', emptyOptionValue: 'none', fields: [{ fieldName: 'plan' }] }];
	assert.deepEqual(getFormDefaults(meta), { plan: 'none' });
	assert.deepEqual(getDataForQuery(meta, { plan: 'none' }), {});
	assert.deepEqual(getDiff(meta, { plan: 'none' }, { plan: 0 }), { plan: 'none' });

	meta[0].fields[0].attrs = { emptyOptionValue: null };
	assert.deepEqual(getFormDefaults(meta), { plan: null });
	assert.deepEqual(getDataForQuery(meta, { plan: null }), {});

	meta[0].fields[0].attrs = { emptyOptionValue: 0 };
	assert.deepEqual(getFormDefaults(meta), { plan: 0 });
	assert.deepEqual(getDataForQuery(meta, { plan: 0 }), {});
});

// An explicitly emptied number picker differs from zero for a non-nullable field.
test('number picker comparisons distinguish an empty input from zero', () => {
	const meta = [{ type: 'number_picker', fields: [{ fieldName: 'quantity' }] }];
	assert.deepEqual(getDiff(meta, { quantity: '' }, { quantity: 0 }), { quantity: '' });
	assert.deepEqual(getDataForQuery(meta, { quantity: '' }), { quantity: '' });
});

// Scalar and multiple selections use the same value-comparison rules as the select controls.
test('select helpers compare equivalent option values and honor custom equality', () => {
	const meta = [
		{ type: 'select', fields: [{ fieldName: 'region' }] },
		{ type: 'select_combo', fields: [{ fieldName: 'city', attrs: { isValueEqual: (a, b) => a?.id === b?.id } }] },
		{ type: 'multiselect', fields: [{ fieldName: 'statuses' }] },
	];
	const original = { region: { id: 0 }, city: { id: 3, label: 'Old' }, statuses: [{ id: 1 }, 0] };
	const equivalent = { region: { id: '0' }, city: { id: 3, label: 'New' }, statuses: [{ id: '1' }, '0'] };
	assert.deepEqual(getDiff(meta, equivalent, original), {});
	assert.deepEqual(getDiff(meta, { ...equivalent, statuses: ['0', { id: '1' }] }, original), {
		statuses: ['0', { id: '1' }],
	});
});

// A fresh array of equivalent selected values is omitted from a filter query;
// changing the order or clearing the selection is retained.
test('query data compares explicit multiselect defaults by value and order', () => {
	const meta = [{ type: 'multiselect', fields: [{ fieldName: 'regions', default: [{ id: 1 }, 0] }] }];
	assert.deepEqual(getDataForQuery(meta, { regions: [{ id: '1' }, '0'] }), {});
	assert.deepEqual(getDataForQuery(meta, { regions: ['0', { id: '1' }] }), { regions: ['0', { id: '1' }] });
	assert.deepEqual(getDataForQuery(meta, { regions: [] }), { regions: [] });
});

// Missing changed fields are returned as serializable empty values instead of undefined.
test('omitted current values can be serialized as clearing changes', () => {
	const meta = [
		{ type: 'text', fields: [{ fieldName: 'title' }] },
		{ type: 'select', fields: [{ fieldName: 'department' }] },
		{ type: 'multiselect', fields: [{ fieldName: 'roles' }] },
		{ type: 'switch', fields: [{ fieldName: 'enabled' }] },
	];
	const original = { title: 'Title', department: 0, roles: ['editor'], enabled: true };
	assert.deepEqual(JSON.parse(JSON.stringify(getDiff(meta, {}, original))), {
		title: '', department: null, roles: [], enabled: false,
	});
});

// Editing a returned selection cannot mutate the explicit array default held in metadata.
test('explicit array defaults are independent of the returned model', () => {
	const selected = ['draft'];
	const meta = [{ type: 'tag_panel', fields: [{ fieldName: 'statuses', default: selected }] }];
	const defaults = getFormDefaults(meta);
	defaults.statuses.push('blocked');
	assert.deepEqual(selected, ['draft']);
	assert.deepEqual(getFormDefaults(meta), { statuses: ['draft'] });
});

// Custom widgets may use entry context while unspecified types retain the built-in rules.
test('custom registry overrides receive metadata entry context', () => {
	const meta = [
		{ type: 'custom', label: 'Custom', fields: [{ fieldName: 'selection' }] },
		{ type: 'switch', fields: [{ fieldName: 'enabled' }] },
	];
	const widgets = {
		custom: {
			normalize: (value, field, entry) => value ?? entry.label,
			isEqual: (a, b, field, entry) => a.toLowerCase() === b.toLowerCase() && entry.label === 'Custom',
		},
	};
	assert.deepEqual(getFormDefaults(meta, widgets), { selection: 'Custom', enabled: false });
	assert.deepEqual(getDataForQuery(meta, { selection: 'custom', enabled: true }, widgets), { enabled: true });
});
