import { computed, ref, shallowRef, watch } from 'vue';
import { useResizeObserver } from '@vueuse/core';


/**
 * Measures the natural option layout against the collapsed viewport.
 * Partially visible options remain interactive. Fully hidden options are excluded from navigation.
 *
 * @param {import('vue').Ref<HTMLElement | null>} optionsRoot - Full, unclipped option layout.
 * @param {import('vue').Ref<Array>} items - Rendered option rows and group headings.
 * @param {import('vue').Ref<number | null>} maxVisiblePx - Collapsed height in CSS pixels.
 */
export function useTagPanelCollapse(optionsRoot, items, maxVisiblePx) {
	const expanded = ref(false);
	const measuredOptions = shallowRef(null);

	const clippedOptions = computed(() => maxVisiblePx.value ? (measuredOptions.value?.clipped ?? []) : []);
	const collapsed = computed(() => !expanded.value && clippedOptions.value.length > 0);
	const contentStyle = computed(() => collapsed.value
		? { '--fui-tag-panel-visible-height': `${maxVisiblePx.value}px` }
		: undefined);

	function isVisible(index) {
		return expanded.value || !maxVisiblePx.value || !measuredOptions.value?.hidden.has(index);
	}

	function measureOptions() {
		const root = optionsRoot.value;
		if (!maxVisiblePx.value || !root || !root.clientWidth) return;

		const cutoff = root.getBoundingClientRect().top + maxVisiblePx.value;
		const clipped = [];
		const hidden = new Set();

		for (const tag of root.querySelectorAll('[data-option-index]')) {
			const index = Number(tag.dataset.optionIndex);
			const rect = tag.getBoundingClientRect();
			if (rect.bottom > cutoff) clipped.push(index);
			if (rect.top >= cutoff) hidden.add(index);
		}
		measuredOptions.value = { clipped, hidden };
	}

	useResizeObserver(optionsRoot, measureOptions);
	watch([items, maxVisiblePx], measureOptions, { flush: 'post' });

	return { expanded, collapsed, clippedOptions, contentStyle, isVisible };
}
