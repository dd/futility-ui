<script setup>
import { computed } from 'vue';
import FButton from '../FButton';
import FIcon from '../FIcon';
import FLoader from '../FLoader';
import { paginationSizes, positiveInteger } from '../FPaginationNumbered/pagination.js';

defineOptions({ name: 'FPaginationPrevNext' });

const props = defineProps({
	/** Total number of pages. */
	pageCount: { type: Number, required: true },
	/** Control size. */
	size: { type: String, default: 's', validator: value => paginationSizes.includes(value) },
	/** Disables both navigation buttons. */
	disabled: Boolean,
	/** Shows a loader on the given button and locks both controls during navigation. */
	loadingDirection: {
		type: String,
		default: null,
		validator: value => ['previous', 'next'].includes(value),
	},
	/** Overrides the navigation landmark name (`navigation`) and the `previous` and `next` button text. */
	labels: { type: Object, default: () => ({}) },
	/** Uses matching outline buttons or emphasizes the next button. */
	appearance: {
		type: String,
		default: 'uniform',
		validator: value => ['uniform', 'accented'].includes(value),
	},
});

/** Current one-based page. */
const model = defineModel({ type: Number, default: 1 });
const lastPage = computed(() => positiveInteger(props.pageCount, 1));
const page = computed(() => Math.min(positiveInteger(model.value, 1), lastPage.value));
const accented = computed(() => props.appearance === 'accented');
const locked = computed(() => props.disabled || Boolean(props.loadingDirection));
</script>

<template>
	<nav class="fui-pagination-prev-next" :aria-label="labels.navigation ?? 'Pagination'">
		<FButton
			:size="size"
			color="gray-200"
			design="outline"
			:busy="loadingDirection === 'previous'"
			no-busy-loader
			:disabled="locked || page === 1"
			@click="model = page - 1"
		>
			<FLoader v-if="loadingDirection === 'previous'" class="fui-pagination-prev-next-spinner" hide-track />
			<FIcon v-else name="arrow_left" :stroke-width="1.6" class="fui-pagination-prev-next-arrow" />
			{{ labels.previous ?? 'Previous' }}
		</FButton>
		<FButton
			:class="{ 'fui-pagination-prev-next-forward': accented }"
			:size="size"
			:color="accented ? 'gray-100' : 'gray-200'"
			:design="accented ? 'normal' : 'outline'"
			:busy="loadingDirection === 'next'"
			no-busy-loader
			:disabled="locked || page === lastPage"
			@click="model = page + 1"
		>
			{{ labels.next ?? 'Next' }}
			<FLoader v-if="loadingDirection === 'next'" class="fui-pagination-prev-next-spinner" hide-track />
			<FIcon v-else name="arrow_right" :stroke-width="1.6" class="fui-pagination-prev-next-arrow" />
		</FButton>
	</nav>
</template>
