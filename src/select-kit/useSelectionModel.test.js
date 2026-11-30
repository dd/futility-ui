import assert from 'node:assert/strict';
import test from 'node:test';
import { computed, ref, shallowRef } from 'vue';
import { useSelectionModel } from './useSelectionModel.js';

// Direct assignment and selection operations share the same single-value model.
test('single selection follows external assignments and clears to null', () => {
	const value = ref(null);
	const options = [ { value: 0, label: 'Zero' }, { value: false, label: 'False' } ];
	const selection = useSelectionModel(value, { optionList: options });
	selection.select(options[0]);
	assert.equal(value.value, 0);
	assert.equal(selection.selectedOptions.value[0], options[0]);
	value.value = false;
	assert.equal(selection.isSelected(options[1]), true);
	assert.equal(selection.selectedOptions.value[0], options[1]);
	selection.clear();
	assert.equal(value.value, null);
	assert.deepEqual(selection.selectedOptions.value, []);
});

// Unavailable values survive option refreshes and resolve when options reappear.
test('missing options do not erase the model', () => {
	const value = ref('a');
	const options = shallowRef([]);
	const selection = useSelectionModel(value, { optionList: options });
	assert.deepEqual(selection.selectedOptions.value, []);
	assert.equal(value.value, 'a');
	options.value = [ { value: 'a', label: 'A' } ];
	assert.deepEqual(selection.selectedOptions.value, options.value);
	options.value = [];
	assert.deepEqual(selection.selectedOptions.value, []);
	assert.equal(value.value, 'a');
});

// Equality prevents duplicate object values; removal also uses the comparator.
test('multiple operations use value equality and never mutate the supplied array', () => {
	const initial = Object.freeze([ { id: 1 } ]);
	const value = shallowRef(initial);
	const selection = useSelectionModel(value, { multiple: true, isValueEqual: (a, b) => a.id === b.id });
	selection.add({ value: { id: 1 } });
	assert.equal(value.value, initial);
	selection.add({ value: { id: 2 } });
	assert.deepEqual(value.value, [ { id: 1 }, { id: 2 } ]);
	assert.equal(initial.length, 1);
	selection.remove({ value: { id: 1 } });
	assert.deepEqual(value.value, [ { id: 2 } ]);
	selection.toggle({ value: { id: 2 } });
	assert.deepEqual(value.value, []);
	selection.toggle({ value: { id: 3 } });
	assert.deepEqual(value.value, [ { id: 3 } ]);
	selection.clear();
	assert.deepEqual(value.value, []);
});

// Displayed options follow model order, independently of source order.
test('selected options preserve model order and omit unresolved values', () => {
	const value = ref([ 'b', 'missing', 'a' ]);
	const a = { value: 'a', label: 'A' };
	const b = { value: 'b', label: 'B' };
	const selection = useSelectionModel(value, { multiple: true, optionList: [ a, b ] });
	assert.deepEqual(selection.selectedOptions.value, [ b, a ]);
	assert.deepEqual(value.value, [ 'b', 'missing', 'a' ]);
});

// Writable computed models receive assignments through their setter.
test('selection writes through a controlled model', () => {
	const source = ref('a');
	const updates = [];
	const value = computed({ get: () => source.value, set: (next) => updates.push(next) });
	const selection = useSelectionModel(value, { optionList: [ { value: 'a' }, { value: 'b' } ] });
	selection.select({ value: 'b' });
	assert.deepEqual(updates, [ 'b' ]);
	assert.equal(selection.selectedOptions.value[0].value, 'a');
	source.value = 'b';
	assert.equal(selection.selectedOptions.value[0].value, 'b');
});

// The multiple-only operations cannot silently change a scalar model to an array.
test('multiple-only operations reject a single-selection configuration', () => {
	const value = ref('a');
	const selection = useSelectionModel(value);
	for (const method of [ 'add', 'remove', 'toggle' ]) {
		assert.throws(() => selection[method]({ value: 'b' }), TypeError);
	}
	assert.equal(value.value, 'a');
});

// Getter-based configuration remains reactive without rewriting the model on mode changes.
test('reactive configuration supports replacement and clearing in multiple mode', () => {
	const multiple = ref(false);
	const value = ref('a');
	const selection = useSelectionModel(value, { multiple: () => multiple.value });
	multiple.value = true;
	assert.equal(value.value, 'a');
	selection.select({ value: 'b' });
	assert.deepEqual(value.value, [ 'b' ]);
	selection.clear();
	assert.deepEqual(value.value, []);
});

// A widget can make null an actual option rather than an absent selection.
test('supports a custom absence predicate for explicit empty options', () => {
	const value = ref(null);
	const options = [ { value: null, label: 'None' }, { value: 1, label: 'One' } ];
	const allowEmpty = ref(true);
	const selection = useSelectionModel(value, {
		optionList: options,
		isEmptyValue: (value) => !allowEmpty.value && value == null,
	});
	assert.deepEqual(selection.selectedOptions.value, [ options[0] ]);
	assert.equal(selection.isSelected(options[0]), true);
	allowEmpty.value = false;
	assert.deepEqual(selection.selectedOptions.value, []);
	selection.select(options[1]);
	assert.deepEqual(selection.selectedOptions.value, [ options[1] ]);
});
