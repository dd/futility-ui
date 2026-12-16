/**
 * Put a request before and after the loaded range when possible, and one
 * request at the start of each gap. The work is bounded by the loaded pages.
 */
export function paginationEntries(loadedPages, pageCount) {
	if (!Number.isSafeInteger(pageCount) || pageCount < 1) return [];

	const pages = [...new Set(loadedPages.filter(page =>
		Number.isSafeInteger(page) && page >= 1 && page <= pageCount,
	))].sort((left, right) => left - right);
	if (!pages.length) return [{ key: 'next', page: 1, direction: 'next' }];

	const entries = [];
	if (pages[0] > 1) {
		entries.push({ key: 'previous', page: pages[0] - 1, direction: 'previous' });
	}

	let previousPage = pages[0];
	for (const page of pages) {
		if (page > previousPage + 1) {
			entries.push({
				key: `gap-${page}`,
				page: previousPage + 1,
				direction: 'gap',
				remaining: page - previousPage - 1,
			});
		}
		entries.push({ key: `page-${page}`, page });
		previousPage = page;
	}

	const lastPage = pages.at(-1);
	if (lastPage < pageCount) entries.push({ key: 'next', page: lastPage + 1, direction: 'next' });
	return entries;
}
