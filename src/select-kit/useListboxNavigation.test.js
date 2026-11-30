import assert from 'node:assert/strict';
import test from 'node:test';
import { effectScope, nextTick, ref } from 'vue';

import { useListboxNavigation } from './useListboxNavigation.js';


// Reopening a list starts a new prefix search, even within the type-ahead timeout.
test('reset clears the type-ahead query', (t) => {
	const scope = effectScope();
	t.after(() => scope.stop());
	const navigation = scope.run(() => useListboxNavigation([
		{ value: 'marketing', label: 'Marketing' },
		{ value: 'design', label: 'Design' },
	]));

	assert.equal(navigation.typeahead('m'), 0);
	assert.equal(navigation.typeahead('a'), 0);
	navigation.reset();

	assert.equal(navigation.highlightedIndex.value, -1);
	assert.equal(navigation.typeahead('d'), 1);
});

// Enter follows the highlighted option when its index changes.
test('retains the highlighted option across a reorder', (t) => {
	const options = ref([ { value: 'alpha' }, { value: 'beta' } ]);
	const scope = effectScope();
	t.after(() => scope.stop());
	const navigation = scope.run(() => useListboxNavigation(options));
	navigation.highlight(0);

	options.value.reverse();
	let selection;
	navigation.handleKeydown({ key: 'Enter', preventDefault() {} }, {
		onSelect: (option, index) => { selection = [ option.value, index ]; },
	});
	assert.deepEqual(selection, [ 'alpha', 1 ]);
});

// A stable key identifies a row even when its object was recreated.
test('retains the highlight when options are recreated with stable keys', (t) => {
	const options = ref([ { value: { id: 1 } }, { value: { id: 2 } } ]);
	const scope = effectScope();
	t.after(() => scope.stop());
	const navigation = scope.run(() => useListboxNavigation(options, {
		getOptionKey: (option) => option.value.id,
	}));
	navigation.highlight(0);

	options.value = [ { value: { id: 2 } }, { value: { id: 1 } } ];
	assert.equal(navigation.highlightedIndex.value, 1);
	assert.equal(navigation.highlightedOption.value, options.value[1]);
});

// Removing the highlighted option clears the highlight instead of selecting its neighbor.
test('clears the highlight when the option is removed', (t) => {
	const options = ref([ { value: 1 }, { value: '1' } ]);
	const scope = effectScope();
	t.after(() => scope.stop());
	const navigation = scope.run(() => useListboxNavigation(options));
	navigation.highlight(0);

	options.value.shift();
	const action = navigation.handleKeydown({ key: 'Enter', preventDefault() {} }, {
		onSelect: () => assert.fail('Enter must leave the value unchanged'),
	});
	assert.equal(action, 'noop');
	assert.equal(navigation.highlightedIndex.value, -1);
});

// Disabling a highlighted row clears it, including an in-place update.
test('clears the highlight when an option becomes disabled', async (t) => {
	const options = ref([ { value: 'alpha', disabled: false } ]);
	const scope = effectScope();
	t.after(() => scope.stop());
	const navigation = scope.run(() => useListboxNavigation(options));
	navigation.highlight(0);

	options.value[0].disabled = true;
	assert.equal(navigation.highlightedOption.value, null);
	await nextTick();
	options.value[0].disabled = false;
	assert.equal(navigation.highlightedIndex.value, -1);
});
