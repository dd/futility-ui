import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reactive } from 'vue';
import { compactPageSlots, pageSlots } from './pagination.js';
import { usePaginationQuery } from './usePaginationQuery.js';

// The reference layouts keep the active page in the middle and reserve missing positions.
test('pagination reserves positions near both ends and shows ellipses for distant pages', () => {
	assert.deepEqual(pageSlots(2, 100), [null, null, null, 1, 2, 3, 4, '…', 100]);
	assert.deepEqual(pageSlots(5, 100), [1, 2, 3, 4, 5, 6, 7, '…', 100]);
	assert.deepEqual(pageSlots(7, 100), [1, '…', 5, 6, 7, 8, 9, '…', 100]);
	assert.deepEqual(pageSlots(99, 100), [1, '…', 97, 98, 99, 100, null, null, null]);
});

// A short result set displays each available page once, even if the current page is an endpoint.
test('short pagination keeps all available pages and does not duplicate endpoints', () => {
	assert.deepEqual(pageSlots(1, 3), [null, null, null, null, 1, 2, 3, null, null]);
	assert.deepEqual(pageSlots(2, 3), [null, null, null, 1, 2, 3, null, null, null]);
	assert.deepEqual(pageSlots(3, 3), [null, null, 1, 2, 3, null, null, null, null]);
});

// The narrow strip prioritizes the current page and keeps the endpoints when there is room.
test('compact pagination keeps consecutive controls without empty slots', () => {
	assert.deepEqual(compactPageSlots(3, 10, 7), [1, 2, 3, 4, 5, '…', 10]);
	assert.deepEqual(compactPageSlots(6, 100, 5), [1, '…', 6, '…', 100]);
	assert.deepEqual(compactPageSlots(99, 100, 7), [1, '…', 96, 97, 98, 99, 100]);
	assert.deepEqual(compactPageSlots(9, 10, 3), [8, 9, 10]);
	assert.deepEqual(compactPageSlots(4, 10, 1), [4]);
	assert.deepEqual(compactPageSlots(1, 2, 5), [1, 2]);
});

// The model follows URL changes, including navigation back to a query with invalid values.
test('pagination query reads current route and falls back for invalid or repeated parameters', () => {
	const route = reactive({ query: { page: '4', page_size: '50' } });
	const { pagination } = usePaginationQuery(route, {}, { defaultPageSize: 10 });
	assert.deepEqual(pagination.value, { page: 4, pageSize: 50 });

	route.query = { page: ['1', '2'], page_size: '1.5' };
	assert.deepEqual(pagination.value, { page: 1, pageSize: 10 });
	route.query = { page: '9007199254740992', page_size: '0' };
	assert.deepEqual(pagination.value, { page: 1, pageSize: 10 });
});

// Changing the page writes one location with the original path, filters and fragment.
test('pagination query pushes a single location and preserves unrelated keys', async () => {
	const route = reactive({ path: '/orders', hash: '#results', query: { status: ['paid', 'pending'], page: '7' } });
	const calls = [];
	const router = { push: async location => { calls.push(location); return 'done'; } };
	const { setPagination } = usePaginationQuery(route, router);

	assert.equal(await setPagination({ page: 1, pageSize: 50 }), 'done');
	assert.deepEqual(calls, [{
		path: '/orders',
		hash: '#results',
		query: { status: ['paid', 'pending'], page_size: '50' },
	}]);
	assert.deepEqual(route.query, { status: ['paid', 'pending'], page: '7' });
});

// Custom query keys and replace mode allow consumers to control the browser history.
test('pagination query replaces with custom keys and skips redundant writes', () => {
	const route = { path: '/', hash: '', query: { p: '2', size: '50' } };
	const calls = [];
	const router = { replace: location => calls.push(location) };
	const { pagination, setPagination } = usePaginationQuery(route, router, {
		pageKey: 'p', pageSizeKey: 'size', defaultPageSize: 10, replace: true,
	});

	setPagination(pagination.value);
	assert.equal(calls.length, 0);
	setPagination({ page: 2, pageSize: 10 });
	assert.deepEqual(calls, [{ path: '/', hash: '', query: { p: '2' } }]);
});
