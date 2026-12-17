import { ref } from 'vue';
import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import FPaginationMore from '../FPaginationMore';
import FPaginationMoreContainer from '.';

const LIST_TEMPLATE = `<div class="sbfui-pagination-more-example">
	<FPaginationMoreContainer v-bind="args" :loaded-pages="loadedPages" @load-page="loadPage">
		<template #page="{ page }">
			<ul class="sbfui-pagination-more-cards" role="list" :aria-label="'Orders, page ' + page">
				<li v-for="item in 3" :key="item">
					<span>page #{{ page }}</span>
					<span>item #{{ item }}</span>
				</li>
			</ul>
		</template>
	</FPaginationMoreContainer>
</div>`;

function renderList(args) {
	const loadedPages = ref([...args.loadedPages]);
	function loadPage({ page }) {
		loadedPages.value = [...loadedPages.value, page];
	}
	return {
		components: { FPaginationMoreContainer },
		setup: () => ({ args, loadedPages, loadPage }),
		template: LIST_TEMPLATE,
	};
}

export default {
	title: 'Data/Tables & Pagination/FPaginationMoreContainer',
	id: 'layout-navigation-fpaginationmorecontainer',
	component: FPaginationMoreContainer,
	args: { pageCount: 8, loadedPages: [3, 6, 7] },
	render: renderList,
};

export const Default = {};

export const LocalizedTexts = {
	args: {
		labels: {
			previous: 'Charger la page précédente',
			gap: ({ page, remaining }) => `Charger la page ${page} (${remaining} à charger)`,
			next: 'Charger la page suivante',
		},
	},
	parameters: { docs: { description: { story: 'Load a missing page to see the gap label update its page number and remaining count.' } } },
};

const orderDetails = [
	{ customer: 'Emma Wilson', date: '14 Dec 2026', status: 'Shipped', total: '$128.00' },
	{ customer: 'Noah Park', date: '14 Dec 2026', status: 'Paid', total: '$74.50' },
	{ customer: 'Maya Patel', date: '13 Dec 2026', status: 'Pending', total: '$216.00' },
	{ customer: 'Lucas Martin', date: '13 Dec 2026', status: 'Paid', total: '$49.90' },
	{ customer: 'Sofia Garcia', date: '12 Dec 2026', status: 'Shipped', total: '$182.40' },
];

function ordersForPage(page) {
	const start = (page - 1) * 2;
	return Array.from({ length: 2 }, (_, offset) => {
		const index = start + offset;
		return { number: 1041 + index, ...orderDetails[index % orderDetails.length] };
	});
}

const IN_TABLE_TEMPLATE = `<div class="fui-table-wrap">
	<table class="fui-table fui-table-compact" aria-label="Orders">
		<thead>
			<tr>
				<th scope="col">Page</th>
				<th scope="col">Order</th>
				<th scope="col">Customer</th>
				<th scope="col">Date</th>
				<th scope="col">Status</th>
				<th scope="col" class="text-end">Total</th>
			</tr>
		</thead>
		<tbody>
			<FPaginationMoreContainer v-bind="args" :loaded-pages="loadedPages" @load-page="loadPage">
				<template #page="{ page }">
					<tr v-for="order in ordersForPage(page)" :key="order.number">
						<td>{{ page }}</td>
						<th scope="row">#{{ order.number }}</th>
						<td class="fui:whitespace-nowrap">{{ order.customer }}</td>
						<td class="fui:whitespace-nowrap">{{ order.date }}</td>
						<td>{{ order.status }}</td>
						<td class="text-end tabular-nums">{{ order.total }}</td>
					</tr>
				</template>
				<template #control="{ buttonProps, label }">
					<tr>
						<td colspan="6" style="text-align: center">
							<FPaginationMore v-bind="buttonProps">{{ label }}</FPaginationMore>
						</td>
					</tr>
				</template>
			</FPaginationMoreContainer>
		</tbody>
	</table>
</div>`;

export const InTable = {
	render(args) {
		const story = renderList(args);
		return {
			...story,
			components: { FPaginationMoreContainer, FPaginationMore },
			setup: () => ({ ...story.setup(), ordersForPage }),
			template: IN_TABLE_TEMPLATE,
		};
	},
};

export const LoadingGap = { args: { loadingPages: [4] } };
export const Disabled = { args: { disabled: true } };

const appearance = makeAppearanceStories(FPaginationMoreContainer, {
	Scheme: { content: renderList },
});

export const Scheme = { ...appearance.Scheme, name: 'Scheme (Light/Dark)' };
