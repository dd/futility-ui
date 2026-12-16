import { computed } from 'vue';
import { positiveInteger } from './pagination.js';

function readInteger(value, fallback) {
	return typeof value === 'string' && /^[1-9]\d*$/.test(value)
		? positiveInteger(Number(value), fallback)
		: fallback;
}

/**
 * Derive a pagination model from a reactive route and write it with a Vue Router-compatible
 * navigator. Defaults are omitted from the query. Navigation preserves the path, hash
 * and any unrelated query values. Return the write handler's promise to surface router failures.
 */
export function usePaginationQuery(route, router, {
	pageKey = 'page',
	pageSizeKey = 'page_size',
	defaultPageSize = 25,
	replace = false,
} = {}) {
	const fallbackSize = positiveInteger(defaultPageSize, 25);
	const pagination = computed(() => ({
		page: readInteger(route.query[pageKey], 1),
		pageSize: readInteger(route.query[pageSizeKey], fallbackSize),
	}));

	function setPagination({ page, pageSize }) {
		const query = { ...route.query };
		const nextPage = positiveInteger(page, 1);
		const nextSize = positiveInteger(pageSize, fallbackSize);

		if (nextPage === 1) delete query[pageKey];
		else query[pageKey] = String(nextPage);
		if (nextSize === fallbackSize) delete query[pageSizeKey];
		else query[pageSizeKey] = String(nextSize);

		if (query[pageKey] === route.query[pageKey] && query[pageSizeKey] === route.query[pageSizeKey]) return;
		return router[replace ? 'replace' : 'push']({ path: route.path, query, hash: route.hash });
	}

	return { pagination, setPagination };
}
