import assert from 'node:assert/strict';
import { test } from 'node:test';
import { paginationEntries } from './entries.js';

// Disjoint pages appear in order, with a control before, inside and after the loaded range.
test('incremental pagination derives controls from unsorted pages with gaps', () => {
	assert.deepEqual(paginationEntries([7, 3, 6, 7, 0, 9, 5.5], 8), [
		{ key: 'previous', page: 2, direction: 'previous' },
		{ key: 'page-3', page: 3 },
		{ key: 'gap-6', page: 4, direction: 'gap', remaining: 2 },
		{ key: 'page-6', page: 6 },
		{ key: 'page-7', page: 7 },
		{ key: 'next', page: 8, direction: 'next' },
	]);
});

// An empty data source has no action, while an unloaded set can still request the first page.
test('incremental pagination distinguishes an empty result from unloaded pages', () => {
	assert.deepEqual(paginationEntries([], 0), []);
	assert.deepEqual(paginationEntries([], 8), [{ key: 'next', page: 1, direction: 'next' }]);
});

// Loading the first missing page updates the existing control and removes it when the gap closes.
test('incremental pagination advances the same gap control until it is filled', () => {
	const entries = paginationEntries([1, 2, 4], 4);
	assert.deepEqual(entries.find(entry => entry.direction), { key: 'gap-4', page: 3, direction: 'gap', remaining: 1 });
	assert.deepEqual(paginationEntries([1, 2, 3, 4], 4).filter(entry => entry.direction), []);
});
