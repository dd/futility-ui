export const paginationSizes = Object.freeze(['s', 'xs', '2xs']);

// Page numbers and sizes must be positive integers that JavaScript can represent exactly.
export function positiveInteger(value, fallback) {
	return Number.isSafeInteger(value) && value > 0 ? value : fallback;
}

/** Reserve four positions on either side of the current page, like the legacy pager. */
export function pageSlots(page, pageCount) {
	const previousCount = page - 1;
	const nextCount = pageCount - page;

	return [
		previousCount >= 4 ? 1 : null,
		previousCount > 4 ? '…' : previousCount >= 3 ? page - 3 : null,
		previousCount >= 2 ? page - 2 : null,
		previousCount >= 1 ? page - 1 : null,
		page,
		nextCount >= 1 ? page + 1 : null,
		nextCount >= 2 ? page + 2 : null,
		nextCount > 4 ? '…' : nextCount >= 3 ? page + 3 : null,
		nextCount >= 4 ? pageCount : null,
	];
}

/** Build a contiguous strip for a narrow container, keeping the endpoints when space allows. */
export function compactPageSlots(page, pageCount, limit) {
	const length = Math.min(pageCount, limit);
	const sequence = (start, size) => Array.from({ length: size }, (_, index) => start + index);

	if (pageCount <= limit) return sequence(1, length);

	const offset = Math.floor(length / 2);
	if (length < 5) return sequence(Math.max(1, Math.min(page - offset, pageCount - length + 1)), length);
	if (page <= length - 3) return [...sequence(1, length - 2), '…', pageCount];
	if (page >= pageCount - length + 4) return [1, '…', ...sequence(pageCount - length + 3, length - 2)];
	return [1, '…', ...sequence(page - (offset - 2), length - 4), '…', pageCount];
}
