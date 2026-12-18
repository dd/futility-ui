import assert from 'node:assert/strict';
import test from 'node:test';

import { DEFAULT_WIDGETS } from './constants.js';
import { getDiff, getFormDefaults } from './utils.js';

const meta = [
	{ type: 'select_combo', fields: [{ fieldName: 'city' }] },
	{ type: 'multiselect', fields: [{ fieldName: 'regions' }] },
	{ type: 'multiselect_combo', fields: [{ fieldName: 'countries' }] },
	{ type: 'input_autocomplete', fields: [{ fieldName: 'address' }] },
];

// Each control starts with the empty value expected by its model.
test('computes defaults for select widgets and text autocomplete', () => {
	assert.deepEqual(getFormDefaults(meta, DEFAULT_WIDGETS), {
		city: null, regions: [], countries: [], address: '',
	});
});

// A fresh array with the same values is unchanged, and clearing an existing array is a change.
test('compares multiple selections by their values and order', () => {
	const original = { regions: ['eu', 'as'], countries: [0] };
	const current = { regions: ['eu', 'as'], countries: [0] };
	assert.deepEqual(getDiff(meta, current, original, DEFAULT_WIDGETS), {});
	assert.deepEqual(getDiff(meta, { regions: ['as', 'eu'], countries: [] }, original, DEFAULT_WIDGETS), {
		regions: ['as', 'eu'], countries: [],
	});
});

// Tag panels start with an empty selection and compare arrays by value and order.
test('tag panel defaults and diffs use the selection array contract', () => {
	const meta = [{ type: 'tag_panel', fields: [{ fieldName: 'statuses' }] }];
	assert.deepEqual(getFormDefaults(meta, DEFAULT_WIDGETS), { statuses: [] });
	assert.deepEqual(getDiff(meta, { statuses: ['draft'] }, { statuses: ['draft'] }, DEFAULT_WIDGETS), {});
	assert.deepEqual(getDiff(meta, { statuses: [] }, { statuses: ['draft'] }, DEFAULT_WIDGETS), { statuses: [] });
});
