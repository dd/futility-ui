import { computed, shallowRef, watch } from 'vue';

/** Keeps the selected label independent of the current results. */
export function useResolvedOption({ model, options, handler, isEqual }) {
	const cached = shallowRef(null);
	const matching = option => option && isEqual(option.value, model.value);
	const known = computed(() => model.value == null ? null
		: options.value.find(matching) ?? (matching(cached.value) ? cached.value : null));
	const current = computed(() => known.value ?? (model.value == null ? null : { value: model.value }));

	watch(known, option => {
		if (option) cached.value = option;
	}, { flush: 'sync' });
	watch([model, known, handler], async ([value, option, resolve], _, onCleanup) => {
		if (value == null || option || !resolve) return;
		const request = new AbortController();
		onCleanup(() => request.abort());
		try {
			const resolved = await resolve(value, { signal: request.signal });
			if (!request.signal.aborted && matching(resolved)) cached.value = resolved;
		} catch {
			// The raw value remains available when its label cannot be resolved.
		}
	}, { immediate: true });

	return { current, known, remember: option => { cached.value = option; } };
}
