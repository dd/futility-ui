<script setup>
import { useResizeObserver } from '@vueuse/core';
import { computed, ref, watch } from 'vue';
import FIcon from '../FIcon';
import { compactPageSlots, pageSlots, paginationSizes, positiveInteger } from './pagination.js';

defineOptions({ name: 'FPaginationNumbered' });

const props = defineProps({
	/** Total number of pages. */
	pageCount: { type: Number, required: true },
	/** Control size. */
	size: { type: String, default: 's', validator: value => paginationSizes.includes(value) },
	/** Disables navigation while data is unavailable. */
	disabled: Boolean,
	/** Overrides accessible names with `navigation`, `previous`, `next`, or `page(pageNumber)`. */
	labels: { type: Object, default: () => ({}) },
});

/** Current one-based page. */
const model = defineModel({ type: Number, default: 1 });

const labels = computed(() => ({
	navigation: 'Pagination',
	previous: 'Previous page',
	next: 'Next page',
	page: page => `Page ${page}`,
	...props.labels,
}));

const pageCount = computed(() => positiveInteger(props.pageCount, 1));
const page = computed(() => Math.min(positiveInteger(model.value, 1), pageCount.value));
const digits = computed(() => String(pageCount.value).length);
const strip = ref(null);
const slotLimit = ref(9);
const needsScroll = ref(false);
const pages = computed(() => slotLimit.value === 9
	? pageSlots(page.value, pageCount.value)
	: compactPageSlots(page.value, pageCount.value, slotLimit.value));

function updateSlotLimit() {
	if (!strip.value) return;

	const style = getComputedStyle(strip.value);
	const cellWidth = parseFloat(style.gridAutoColumns);
	const minCellWidth = parseFloat(style.getPropertyValue('--fui-pagination-cell-min-width'));
	const maxSlots = Number(style.getPropertyValue('--fui-pagination-max-slots')) || 9;
	const space = strip.value.getBoundingClientRect().width;

	// Keep an odd number of page slots, with one arrow on either side.
	slotLimit.value = [9, 7, 5, 3].find(limit => limit <= maxSlots && (limit + 2) * cellWidth <= space + 0.01) ?? 1;
	needsScroll.value = space < 3 * minCellWidth;
}

useResizeObserver(strip, updateSlotLimit);
watch([digits, () => props.size], updateSlotLimit, { flush: 'post' });

function selectPage(nextPage) {
	if (props.disabled || nextPage < 1 || nextPage > pageCount.value || nextPage === model.value) return;
	model.value = nextPage;
}
</script>

<template>
	<nav
		v-if="pageCount > 1"
		ref="strip"
		class="fui-pagination-pages"
		:class="{
			'fui-pagination-pages-minimal': slotLimit === 1,
			'fui-pagination-pages-scrollable': needsScroll,
		}"
		:aria-label="labels.navigation"
		:data-fui-pagination-size="size"
		:style="{ '--fui-pagination-digits': digits }"
	>
		<button
			type="button"
			class="fui-pagination-cell fui-pagination-page fui-pagination-arrow"
			:aria-label="labels.previous"
			:disabled="disabled || page === 1"
			@click="selectPage(page - 1)"
		><FIcon :stroke-width="1.6" name="chevron_left" /></button>

		<template v-for="(item, index) in pages" :key="typeof item === 'number' ? item : `slot-${index}`">
			<button
				v-if="typeof item === 'number'"
				type="button"
				class="fui-pagination-cell fui-pagination-page"
				:aria-label="labels.page(item)"
				:aria-current="item === page ? 'page' : undefined"
				:disabled="disabled"
				@click="selectPage(item)"
			>{{ item }}</button>
			<span
				v-else
				class="fui-pagination-cell"
				:class="{ 'fui-pagination-placeholder': item === null }"
				aria-hidden="true"
			>{{ item }}</span>
		</template>

		<button
			type="button"
			class="fui-pagination-cell fui-pagination-page fui-pagination-arrow"
			:aria-label="labels.next"
			:disabled="disabled || page === pageCount"
			@click="selectPage(page + 1)"
		><FIcon :stroke-width="1.6" name="chevron_right" /></button>
	</nav>
</template>
