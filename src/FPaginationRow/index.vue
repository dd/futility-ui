<script setup>
import { useResizeObserver } from '@vueuse/core';
import { computed, defineAsyncComponent, ref, useId } from 'vue';
import FPaginationNumbered from '../FPaginationNumbered';
import FPaginationPrevNext from '../FPaginationPrevNext';
import FPaginationMore from '../FPaginationMore';
import { paginationSizes, positiveInteger } from '../FPaginationNumbered/pagination.js';

const FSelect = defineAsyncComponent(() => import('../forms/select/FSelect/index.vue'));

defineOptions({ name: 'FPaginationRow' });

const props = defineProps({
	/** Size of the navigator and page-size selector. */
	size: { type: String, default: 's', validator: value => paginationSizes.includes(value) },
	/** Navigation shown at the end of the row. */
	variant: {
		type: String,
		default: 'numbered',
		validator: value => ['numbered', 'prev-next', 'more'].includes(value),
	},
	/** Appearance of the previous and next buttons in prev-next mode. */
	prevNextAppearance: {
		type: String,
		default: 'uniform',
		validator: value => ['uniform', 'accented'].includes(value),
	},
	/** Total result count. Can be omitted when loading with a cursor in more mode. */
	total: Number,
	/** Allowed numeric page sizes. An empty list hides the picker. */
	pageSizes: { type: Array, default: () => [] },
	/** Shows the page size picker when sizes are supplied. */
	showPageSize: { type: Boolean, default: true },
	/** Shows the result range when a total or a summary slot is supplied. */
	showSummary: { type: Boolean, default: true },
	/** Disables all controls. */
	disabled: Boolean,
	/** Shows the busy indicator in more mode. */
	loading: Boolean,
	/** Shows the loader on the chosen button in prev-next mode. */
	loadingDirection: {
		type: String,
		default: null,
		validator: value => ['previous', 'next'].includes(value),
	},
	/** Overrides whether another batch is available in more mode. */
	hasMore: { type: Boolean, default: undefined },
	/** Overrides `pageSize`, `range({ start, end, total })`, and the active navigator’s labels. */
	labels: { type: Object, default: () => ({}) },
});

/** Current page and page size, updated together. */
const model = defineModel({ type: Object, default: () => ({ page: 1, pageSize: 25 }) });
const emit = defineEmits(['loadMore']);
const pageSizeId = useId();
const pageSizePanel = ref(null);
const row = ref(null);
const stacked = ref(false);

// Keep the row's intrinsic width in parents that size themselves to their content.
useResizeObserver(row, ([entry]) => {
	const root = entry.target.ownerDocument.documentElement;
	const rem = parseFloat(getComputedStyle(root).fontSize);
	const next = entry.contentBoxSize[0].inlineSize < 46 * rem;
	if (next !== stacked.value) {
		// Stacking changes the row height, so apply it outside the observer delivery.
		requestAnimationFrame(() => { stacked.value = next; });
	}
});

const total = computed(() => positiveInteger(props.total, 0));
const pageSize = computed(() => positiveInteger(model.value?.pageSize, 25));
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)));
const page = computed(() => Math.min(positiveInteger(model.value?.page, 1), pageCount.value));
const navigation = computed(() => props.variant === 'prev-next' ? FPaginationPrevNext : FPaginationNumbered);
const sizePickerDisabled = computed(() => props.disabled || (props.variant === 'prev-next' && Boolean(props.loadingDirection)));
const hasMore = computed(() => props.hasMore ?? (page.value < pageCount.value));
const range = computed(() => {
	const offset = (page.value - 1) * pageSize.value;
	const start = props.variant === 'more' ? 1 : offset + 1;
	return {
		start: total.value ? start : 0,
		end: offset + Math.min(pageSize.value, total.value - offset),
		total: total.value,
	};
});
const sizeOptions = computed(() => {
	const sizes = props.pageSizes.filter(size => positiveInteger(size, 0));
	if (!sizes.length) return [];
	return [...new Set([...sizes, pageSize.value])].sort((left, right) => left - right)
		.map(size => ({ value: size, label: String(size) }));
});

function changePage(nextPage) {
	model.value = { page: nextPage, pageSize: pageSize.value };
}

function changePageSize(nextSize) {
	if (sizePickerDisabled.value || nextSize === pageSize.value || !sizeOptions.value.some(option => option.value === nextSize)) return;
	model.value = { page: 1, pageSize: nextSize };
}
</script>

<template>
	<div
		ref="row"
		class="fui-pagination-row"
		:class="{ 'fui-pagination-row-stacked': stacked }"
		:data-fui-pagination-size="size"
	>
		<div v-if="showPageSize && sizeOptions.length" class="fui-pagination-size">
			<label :for="pageSizeId">{{ labels.pageSize ?? 'Rows per page' }}</label>
			<div ref="pageSizePanel" class="fui-pagination-size-panel" />
			<FSelect
				class="fui-pagination-page-size"
				:id="pageSizeId"
				:model-value="pageSize"
				:option-list="sizeOptions"
				:disabled="sizePickerDisabled"
				:teleport-to="pageSizePanel ?? 'body'"
				size="s"
				density="compact"
				required
				@update:model-value="changePageSize"
			/>
		</div>

		<div v-if="showSummary && (props.total !== undefined || $slots.summary)" class="fui-pagination-summary" role="status">
			<slot name="summary" v-bind="range">
				<template v-if="labels.range">{{ labels.range(range) }}</template>
				<template v-else-if="total">
					Showing <strong>{{ range.start }}–{{ range.end }}</strong> of <strong>{{ range.total }}</strong>
				</template>
				<template v-else><strong>0</strong> items</template>
			</slot>
		</div>

		<FPaginationMore
			v-if="variant === 'more'"
			class="fui-pagination-row-controls"
			:size="size"
			:has-more="hasMore"
			:disabled="disabled"
			:loading="loading"
			@load-more="emit('loadMore')"
		>{{ labels.loadMore ?? 'Load more' }}</FPaginationMore>
		<component
			:is="navigation"
			v-else
			class="fui-pagination-row-controls"
			:size="size"
			:model-value="model?.page ?? 1"
			:page-count="pageCount"
			:disabled="disabled"
			:labels="labels"
			v-bind="variant === 'prev-next' ? { appearance: prevNextAppearance, loadingDirection } : {}"
			@update:model-value="changePage"
		/>
	</div>
</template>
