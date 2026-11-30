import assert from 'node:assert/strict';
import test from 'node:test';

import { createListKeyResolver } from './optionList.js';


// A number and its string representation identify different rows.
test('distinguishes number and string keys', () => {
	const resolveKey = createListKeyResolver();
	assert.notEqual(resolveKey('option', 1), resolveKey('option', '1'));
});

// Object keys retain their identity across a change in rendering order.
test('preserves distinct object keys after reordering', () => {
	const resolveKey = createListKeyResolver();
	const first = { id: 1 };
	const second = { id: 2 };
	const firstKey = resolveKey('option', first);
	const secondKey = resolveKey('option', second);

	assert.notEqual(firstKey, secondKey);
	assert.equal(resolveKey('option', second), secondKey);
	assert.equal(resolveKey('option', first), firstKey);
});

// Different symbols can have the same description.
test('distinguishes symbols with the same description', () => {
	const resolveKey = createListKeyResolver();
	const first = Symbol('row');
	const second = Symbol('row');

	assert.notEqual(resolveKey('option', first), resolveKey('option', second));
});

// A group and a top-level option can use the same source key.
test('separates group and option keys', () => {
	const resolveKey = createListKeyResolver();
	assert.notEqual(resolveKey('group', 'design'), resolveKey('option', 'design'));
});
