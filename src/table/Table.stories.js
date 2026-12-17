import { computed, ref } from 'vue';
import SchemePreview from '@storybook-internals/SchemePreview.vue';
import FPaginationRow from '../FPaginationRow';
import { paginationSizes } from '../FPaginationNumbered/pagination.js';

const rows = [
	{ reference: 'Order #1042', due: '15 Mar 2025', amount: '$199.00' },
	{ reference: 'Refund #1038', due: '17 Mar 2025', amount: '−$74.00' },
	{ reference: 'Order #1035', due: '10 Apr 2025', amount: '$399.00' },
	{ reference: 'Order #1031', due: '5 May 2025', amount: '$240.00' },
];

const Example = {
	props: {
		rows: { type: Array, default: () => rows },
		density: String,
		frameless: Boolean,
		rowStyle: String,
		columnLines: Boolean,
		highlightFirstColumn: Boolean,
		highlightRows: Boolean,
	},
	template: `
		<div class="fui-table-wrap">
			<table
				class="fui-table"
				:class="[density, rowStyle, {
					'fui-table-plain': frameless,
					'fui-table-column-lines': columnLines,
					'fui-table-highlight-first': highlightFirstColumn,
					'fui-table-hover': highlightRows,
				}]"
				aria-label="Transactions"
			>
				<thead>
					<tr>
						<th scope="col">Transaction</th>
						<th scope="col">Due date</th>
						<th scope="col" class="text-end">Amount</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="row in rows" :key="row.reference">
						<th scope="row">{{ row.reference }}</th>
						<td>{{ row.due }}</td>
						<td class="text-end tabular-nums">{{ row.amount }}</td>
					</tr>
				</tbody>
			</table>
		</div>
	`,
};

export default {
	title: 'Data/Tables & Pagination/Table',
	id: 'data-table',
	args: {
		density: '',
		frameless: false,
		rowStyle: '',
		columnLines: false,
		highlightFirstColumn: false,
		highlightRows: false,
	},
	argTypes: {
		density: {
			table: { category: 'Story settings', subcategory: 'Table' },
			options: ['', 'fui-table-density-compact', 'fui-table-density-dense'],
			control: {
				type: 'select',
				labels: {
					'': 'Default (20 × 20)',
					'fui-table-density-compact': 'Compact (16 × 6)',
					'fui-table-density-dense': 'Dense (8 × 2)',
				},
			},
		},
		frameless: { control: 'boolean', table: { category: 'Story settings', subcategory: 'Table' } },
		rowStyle: {
			table: { category: 'Story settings', subcategory: 'Table' },
			options: ['', 'fui-table-striped', 'fui-table-no-row-lines'],
			control: {
				type: 'select',
				labels: {
					'': 'Dividers',
					'fui-table-striped': 'Striped',
					'fui-table-no-row-lines': 'None',
				},
			},
		},
		columnLines: { control: 'boolean', table: { category: 'Story settings', subcategory: 'Table' } },
		highlightFirstColumn: { control: 'boolean', table: { category: 'Story settings', subcategory: 'Table' } },
		highlightRows: { control: 'boolean', table: { category: 'Story settings', subcategory: 'Table' } },
	},
	render: args => ({
		components: { Example },
		setup: () => ({ args }),
		template: '<Example v-bind="args" />',
	}),
};

export const Default = {};

export const Compact = {
	args: { density: 'fui-table-density-compact' },
};

export const Dense = {
	args: { density: 'fui-table-density-dense' },
};

export const Striped = {
	args: { rowStyle: 'fui-table-striped' },
};

export const Plain = {
	args: { frameless: true },
};

export const Columns = {
	args: { columnLines: true, highlightFirstColumn: true },
};

export const WithPagination = {
	args: { variant: 'prev-next', paginationSize: 's' },
	argTypes: {
		variant: { control: 'select', options: ['numbered', 'prev-next'], table: { category: 'Story settings', subcategory: 'Pagination' } },
		paginationSize: { control: 'select', options: paginationSizes, table: { category: 'Story settings', subcategory: 'Pagination' } },
	},
	render: args => ({
		components: { Example, FPaginationRow },
		setup() {
			const pagination = ref({ page: 1, pageSize: 2 });
			const visibleRows = computed(() => {
				const { page, pageSize } = pagination.value;
				const start = (page - 1) * pageSize;
				return rows.slice(start, start + pageSize);
			});
			const tableArgs = computed(() => {
				const { variant, paginationSize, ...appearance } = args;
				return appearance;
			});
			return { args, pagination, rows, tableArgs, visibleRows };
		},
		template: `
			<section class="fui-table-card" aria-label="Transactions">
				<Example v-bind="tableArgs" :rows="visibleRows" />
				<footer class="fui-table-card-footer">
					<FPaginationRow
						v-model="pagination"
						:variant="args.variant"
						:size="args.paginationSize"
						:total="rows.length"
						:page-sizes="[2, 4]"
					/>
				</footer>
			</section>
		`,
	}),
};

export const Scheme = {
	name: 'Scheme (Light/Dark)',
	parameters: { layout: 'fullscreen' },
	render: args => ({
		components: { Example, SchemePreview },
		setup: () => ({ args }),
		template: `
			<SchemePreview class="sbfui-table-schemes" column-class="sbfui-table-scheme-column">
				<Example v-bind="args" />
			</SchemePreview>
		`,
	}),
};
