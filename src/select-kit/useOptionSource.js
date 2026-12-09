import { onScopeDispose, ref, toValue, watch } from 'vue';

/** Loads pages for the current query. An aborted request cannot update the list. */
export function useOptionSource({ query, handler, enabled, mergeOptions }) {
	const options = ref([]);
	const loadedPage = ref(0);
	const loadingPage = ref(null);
	const error = ref(null);
	const suppressed = ref(false);
	const hasNext = ref(false);
	let controller;
	let nextPage = 1;

	const abort = () => {
		controller?.abort();
		controller = undefined;
		loadingPage.value = null;
	};

	const load = async (page) => {
		const request = new AbortController();
		controller = request;
		loadingPage.value = page;
		error.value = null;
		try {
			const result = await toValue(handler)(toValue(query), page, { signal: request.signal });
			if (request.signal.aborted) return;
			if (result !== null && !Array.isArray(result?.options)) {
				throw new TypeError('Expected an options array from requestHandler');
			}
			const mergedOptions = mergeOptions(page === 1 ? [] : options.value, result?.options ?? []);
			suppressed.value = result === null;
			loadedPage.value = page;
			options.value = mergedOptions;
			hasNext.value = Boolean(result?.hasNext);
			nextPage = page + 1;
		} catch (cause) {
			if (!request.signal.aborted) error.value = cause;
		} finally {
			if (controller === request) {
				controller = undefined;
				loadingPage.value = null;
			}
		}
	};

	watch([() => toValue(query), () => toValue(handler), () => toValue(enabled)], ([, , active]) => {
		abort();
		options.value = [];
		loadedPage.value = 0;
		error.value = null;
		hasNext.value = false;
		suppressed.value = false;
		nextPage = 1;
		if (active) void load(1);
	}, { immediate: true, flush: 'sync' });
	onScopeDispose(abort);

	const loadNext = () => {
		if (toValue(enabled) && hasNext.value && !controller && !error.value) return load(nextPage);
	};
	const retry = () => {
		if (toValue(enabled) && error.value && !controller) return load(nextPage);
	};
	return { options, loadedPage, loadingPage, hasNext, suppressed, error, loadNext, retry };
}
