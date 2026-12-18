import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_WIDGETS } from './constants.js';
import { getDataForQuery, getDiff, getFormDefaults } from './utils.js';

const meta = [
	{ type: 'number_range', fields: [{ fieldName: 'price_min' }, { fieldName: 'price_max', allowNull: true }] },
	{ type: 'date_range', fields: [{ fieldName: 'created_from' }, { fieldName: 'created_to', allowNull: true }] },
];

// Both range types allow independent empty values, including nullable endpoints.
test('range defaults follow the individual fields', () => {
	assert.deepEqual(getFormDefaults(meta, DEFAULT_WIDGETS), {
		price_min: '', price_max: null, created_from: '', created_to: null,
	});
});

// Query data includes zero and ISO dates while omitting unchanged empty endpoints.
test('open-ended ranges produce independent query parameters', () => {
	assert.deepEqual(getDataForQuery(meta, {
		price_min: 0, price_max: '', created_from: '', created_to: '2026-12-31',
	}, DEFAULT_WIDGETS), {
		price_min: 0, created_to: '2026-12-31',
	});
});

// Clearing one endpoint produces an explicit change and preserves the other value.
test('range diffs retain cleared bounds', () => {
	const original = { price_min: 0, price_max: 100, created_from: '2026-12-01', created_to: '2026-12-31' };
	assert.deepEqual(getDiff(meta, {
		price_min: 0, price_max: null, created_from: '', created_to: '2026-12-31',
	}, original, DEFAULT_WIDGETS), {
		price_max: null, created_from: '',
	});
});
