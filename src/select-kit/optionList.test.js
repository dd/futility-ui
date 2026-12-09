import assert from 'node:assert/strict';
import test from 'node:test';

import { createListKeyResolver, defaultGetOptionKey, isSelectValueEqual } from './optionList.js';


// An explicit empty value has its own key next to numeric and string options.
test('default option keys preserve null and numeric values', () => {
	const values = [ null, 0, 1, '1' ];
	const keys = values.map(value => defaultGetOptionKey({ value }));
	const resolveKey = createListKeyResolver();

	assert.deepEqual(keys, values);
	assert.equal(new Set(keys.map(key => resolveKey('option', key))).size, values.length);
});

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


// Native Vue select matches string representations of primitive values.
test('compares primitives like native Vue select', () => {
	for (const [ a, b ] of [ [ 1, '1' ], [ false, 'false' ], [ NaN, NaN ], [ 0, -0 ] ]) {
		assert.equal(isSelectValueEqual(a, b), true);
	}
	for (const [ a, b ] of [ [ null, undefined ], [ 0, false ], [ '', null ], [ Symbol('x'), Symbol('x') ] ]) {
		assert.equal(isSelectValueEqual(a, b), false);
	}
});

// Fresh data objects and nested arrays can resolve an existing model value.
test('compares structured values and dates', () => {
	assert.equal(isSelectValueEqual({ id: 1, tags: [ 'a' ] }, { tags: [ 'a' ], id: '1' }), true);
	assert.equal(isSelectValueEqual({ id: 1 }, { id: 2 }), false);
	assert.equal(isSelectValueEqual({ id: 1 }, { other: 1 }), false);
	assert.equal(isSelectValueEqual([ 1 ], { 0: 1 }), false);
	assert.equal(isSelectValueEqual(new Date(0), new Date(0)), true);
	assert.equal(isSelectValueEqual(new Date(0), new Date(1)), false);
	assert.equal(isSelectValueEqual(new Date(0), String(new Date(0))), false);
});
