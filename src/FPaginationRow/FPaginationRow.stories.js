import { computed, ref } from 'vue';
import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import { paginationSizes } from '../FPaginationNumbered/pagination.js';
import FPaginationRow from '.';

export default {
	id: 'data-tables-pagination-fpaginationrow',
	title: 'Data/Lists & Tables/FPaginationRow',
	component: FPaginationRow,
	args: { total: 96, pageSizes: [10, 25, 50], modelValue: { page: 1, pageSize: 10 } },
	argTypes: {
		size: { control: 'select', options: paginationSizes },
		variant: { control: 'select', options: ['numbered', 'prev-next', 'more'] },
		prevNextAppearance: { control: 'select', options: ['uniform', 'accented'] },
	},
	render: args => ({
		components: { FPaginationRow },
		setup() {
			const pagination = ref({ ...args.modelValue });
			function loadMore() {
				pagination.value = { ...pagination.value, page: pagination.value.page + 1 };
			}
			return { args, pagination, loadMore };
		},
		template: '<FPaginationRow v-bind="args" v-model="pagination" @load-more="loadMore" />',
	}),
};

export const Default = {};

export const LocalizedTexts = {
	args: {
		variant: 'prev-next',
		labels: {
			pageSize: 'Lignes par page',
			range: ({ start, end, total }) => `${start}–${end} sur ${total}`,
			navigation: 'Pages de résultats',
			previous: 'Précédent',
			next: 'Suivant',
			page: page => `Aller à la page ${page}`,
			loadMore: 'Charger plus',
		},
	},
	parameters: { docs: { description: { story: 'Change the page size or switch the variant in Controls to see the French summary and navigation.' } } },
};

export const BelowTable = {
	name: 'Table Footer',
	args: {
		size: 'xs',
		variant: 'prev-next',
		prevNextAppearance: 'accented',
		total: 18,
		pageSizes: [3, 6, 9],
		modelValue: { page: 1, pageSize: 3 },
	},
	render: args => ({
		components: { FPaginationRow },
		setup() {
			const pagination = ref({ ...args.modelValue });
			const orders = computed(() => {
				const { page, pageSize } = pagination.value;
				const start = args.variant === 'more' ? 0 : (page - 1) * pageSize;
				const end = Math.min(page * pageSize, args.total);
				return Array.from({ length: Math.max(0, end - start) }, (_, index) => 1042 + start + index);
			});
			function loadMore() {
				pagination.value = { ...pagination.value, page: pagination.value.page + 1 };
			}
			const customers = ['Avery Morgan', 'Jordan Lee', 'Taylor Rivera'];
			const amounts = ['$199.00', '$74.00', '$399.00'];
			return { args, pagination, orders, customers, amounts, loadMore };
		},
		template: `
			<section class="fui-table-card" aria-label="Orders">
				<header class="fui-table-card-header">
					<h3 class="fui:m-0 fui:text-sm">Orders</h3>
				</header>
				<div class="fui-table-wrap" tabindex="0" role="region" aria-label="Order columns">
					<table class="fui-table fui-table-density-compact" aria-label="Orders">
						<thead>
							<tr>
								<th scope="col">Order</th>
								<th scope="col">Customer</th>
								<th scope="col">Status</th>
								<th scope="col">Amount</th>
							</tr>
						</thead>
						<tbody>
							<tr v-for="order in orders" :key="order">
								<th scope="row">#{{ order }}</th>
								<td class="fui:whitespace-nowrap">{{ customers[order % customers.length] }}</td>
								<td>{{ order % 2 === 0 ? 'Paid' : 'Pending' }}</td>
								<td>{{ amounts[order % amounts.length] }}</td>
							</tr>
						</tbody>
					</table>
				</div>
				<footer class="fui-table-card-footer">
					<FPaginationRow v-bind="args" v-model="pagination" @load-more="loadMore" />
				</footer>
			</section>
		`,
	}),
};

export const NarrowTable = {
	...BelowTable,
	decorators: [story => ({
		components: { story },
		template: '<div style="inline-size: min(100%, 21rem)"><story /></div>',
	})],
};

export const LoadMore = {
	args: { variant: 'more', showSummary: false },
};

const appearance = makeAppearanceStories(FPaginationRow, {
	Scheme: { model: 'modelValue', columnClass: 'sbfui-pagination-row-scheme-column' },
});

export const Scheme = { ...appearance.Scheme, name: 'Scheme (Light/Dark)' };
