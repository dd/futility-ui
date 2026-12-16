import { createApp, h, ref } from 'vue';
import FPaginationMore from '../FPaginationMore/index.vue';
import FPaginationRow from './index.vue';
import '../styles/components.tailwind.css';

const model = ref({ page: 1, pageSize: 10 });
const total = ref(95);
const disabled = ref(false);
const loading = ref(false);
const loadingDirection = ref(null);
const hasMore = ref(true);
const updates = [];
const moreRequests = ref(0);
const rowRequests = ref(0);
const variant = ref('numbered');
const size = ref(undefined);
const prevNextAppearance = ref(undefined);
const showSummary = ref(true);
const showPageSize = ref(true);
const inTable = ref(false);

const settings = {
	model, total, disabled, loading, loadingDirection, hasMore, variant, size, prevNextAppearance, showSummary, showPageSize, inTable,
};

function update(value) {
	updates.push(value);
	model.value = value;
}

function renderPagination() {
	return h(FPaginationRow, {
		modelValue: model.value,
		total: total.value,
		pageSizes: inTable.value ? [3, 6, 9] : [10, 25, 50],
		disabled: disabled.value,
		variant: variant.value,
		size: size.value,
		prevNextAppearance: prevNextAppearance.value,
		loadingDirection: loadingDirection.value,
		showSummary: showSummary.value,
		showPageSize: showPageSize.value,
		onLoadMore: () => { rowRequests.value++; },
		'onUpdate:modelValue': update,
	});
}

function renderTable() {
	const { page, pageSize } = model.value;
	const start = 1042 + (page - 1) * pageSize;
	return h('section', { class: 'fui-table-card' }, [
		h('div', { class: 'fui-table-wrap', role: 'region', 'aria-label': 'Order columns' }, [
			h('table', { class: 'fui-table', style: { minInlineSize: '640px' } }, [
				h('thead', [h('tr', [h('th', { scope: 'col' }, 'Order')])]),
				h('tbody', Array.from({ length: pageSize }, (_, index) =>
					h('tr', [h('th', { scope: 'row' }, '#' + (start + index))]))),
			]),
		]),
		h('footer', { class: 'fui-table-card-footer' }, [renderPagination()]),
	]);
}

createApp({
	render: () => [
		inTable.value ? renderTable() : renderPagination(),
		h(FPaginationMore, {
			size: size.value,
			hasMore: hasMore.value,
			disabled: disabled.value,
			loading: loading.value,
			onLoadMore: () => { moreRequests.value++; },
		}),
		h('div', { id: 'requests' }, moreRequests.value),
		h('div', { id: 'row-requests' }, rowRequests.value),
	],
}).mount('#app');

window.paginationFixture = options => {
	for (const [key, state] of Object.entries(settings)) {
		if (Object.hasOwn(options, key)) state.value = options[key];
	}
	return updates;
};
