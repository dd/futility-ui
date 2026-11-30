import assert from 'node:assert/strict';
import test from 'node:test';
import { isSelectValueEqual } from './isSelectValueEqual.js';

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
