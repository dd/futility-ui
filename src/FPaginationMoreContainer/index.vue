<script setup>
import { computed } from 'vue';
import FPaginationMore from '../FPaginationMore';
import { paginationSizes } from '../FPaginationNumbered/pagination.js';
import { paginationEntries } from './entries.js';

defineOptions({ name: 'FPaginationMoreContainer' });

const props = defineProps({
	/** Total number of pages, including pages that have not been loaded. */
	pageCount: { type: Number, required: true },
	/** Size of the load buttons, including those rendered through the control slot. */
	size: { type: String, default: 's', validator: value => paginationSizes.includes(value) },
	/** One-based page numbers whose content the app can render. */
	loadedPages: { type: Array, required: true },
	/** Pages with an in-flight request. Each button has its own loading state. */
	loadingPages: { type: Array, default: () => [] },
	/** Disables all load controls, including those rendered through the control slot. */
	disabled: Boolean,
	/** Overrides `previous`, `gap`, and `next` with strings or formatters receiving `{ page, direction, remaining }`. */
	labels: { type: Object, default: () => ({}) },
});

const emit = defineEmits(['loadPage']);

const loading = computed(() => new Set(props.loadingPages));
const labels = computed(() => ({
	previous: 'Load previous',
	next: 'Load next',
	gap: ({ page }) => `Load page ${page}`,
	...props.labels,
}));

const entries = computed(() => paginationEntries(props.loadedPages, props.pageCount).map(entry =>
	entry.direction ? { ...entry, label: label(entry), buttonProps: buttonProps(entry) } : entry,
));

function buttonProps({ page, direction }) {
	return {
		hasMore: true,
		disabled: props.disabled,
		loading: loading.value.has(page),
		size: props.size,
		onLoadMore: () => {
			if (!props.disabled && !loading.value.has(page)) emit('loadPage', { page, direction });
		},
	};
}

function label({ page, direction, remaining }) {
	const text = labels.value[direction];
	return typeof text === 'function' ? text({ page, direction, remaining }) : text;
}
</script>

<template>
	<slot v-if="!entries.length" name="empty" />

	<template v-for="entry in entries" :key="entry.key">
		<slot v-if="!entry.direction" name="page" :page="entry.page" />
		<slot
			v-else
			name="control"
			:page="entry.page"
			:direction="entry.direction"
			:remaining="entry.remaining"
			:label="entry.label"
			:button-props="entry.buttonProps"
		>
			<FPaginationMore v-bind="entry.buttonProps">{{ entry.label }}</FPaginationMore>
		</slot>
	</template>
</template>
