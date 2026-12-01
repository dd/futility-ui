import { computed, shallowRef, watch } from 'vue';

/** Resolves selected labels in a batch and keeps them between searches. */
export function useResolvedOptions({ selectedValues, options, handler, isEqual }) {
	const values = computed(() => [...selectedValues.value]);
	const cache = shallowRef([]);
	const find = (items, value) => items.find(option => option != null && isEqual(option.value, value));
	const lookup = value => find(options.value, value) ?? find(cache.value, value);
	const knownOptions = computed(() => values.value.map(lookup));
	const fallbackOptions = computed(() => values.value.map(value => ({ value })));
	const selectedOptions = computed((previous) => {
		const next = knownOptions.value.map((option, index) => option ?? fallbackOptions.value[index]);
		if (previous?.length === next.length && next.every((option, index) => option === previous[index])) return previous;
		return next;
	});
	const remember = (option) => {
		if (!option || find(cache.value, option.value) === option) return;
		cache.value = [...cache.value.filter(item => !isEqual(item.value, option.value)), option];
	};

	watch(values, (selected) => {
		cache.value = cache.value.filter(option => selected.some(value => isEqual(option.value, value)));
	}, { flush: 'sync' });

	watch([values, options], ([selected, results]) => {
		for (const value of selected) remember(find(results, value));
	}, { immediate: true, flush: 'sync' });

	watch([values, handler], async ([selected, resolve], _, onCleanup) => {
		const missing = selected.filter(value => !lookup(value));
		if (!resolve || !missing.length) return;

		const request = new AbortController();
		onCleanup(() => request.abort());
		try {
			const resolved = await resolve(missing, { signal: request.signal });
			if (request.signal.aborted || !Array.isArray(resolved)) return;
			for (const value of missing) {
				if (values.value.some(current => isEqual(current, value)) && !lookup(value)) remember(find(resolved, value));
			}
		} catch {
			// The triggering widget displays the raw value when a label cannot be loaded.
		}
	}, { immediate: true });

	return {
		knownOptions,
		selectedOptions,
		remember,
	};
}
