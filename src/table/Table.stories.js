import SchemePreview from '@storybook-internals/SchemePreview.vue';

const rows = [
	{ reference: 'Order #1042', due: '15 Mar 2025', amount: '$199.00' },
	{ reference: 'Refund #1038', due: '17 Mar 2025', amount: '−$74.00' },
	{ reference: 'Order #1035', due: '10 Apr 2025', amount: '$399.00' },
	{ reference: 'Order #1031', due: '5 May 2025', amount: '$240.00' },
];

const Example = {
	props: {
		density: String,
		frameless: Boolean,
		rowStyle: String,
		columnLines: Boolean,
		highlightFirstColumn: Boolean,
		highlightRows: Boolean,
	},
	setup: () => ({ rows }),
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
	title: 'Data/Table',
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
			options: ['', 'fui-table-compact', 'fui-table-dense'],
			control: { type: 'select', labels: { '': 'Default' } },
		},
		frameless: { control: 'boolean' },
		rowStyle: {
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
		columnLines: { control: 'boolean' },
		highlightFirstColumn: { control: 'boolean' },
		highlightRows: { control: 'boolean' },
	},
	render: args => ({
		components: { Example },
		setup: () => ({ args }),
		template: '<Example v-bind="args" />',
	}),
};

export const Default = {};

export const Compact = {
	args: { density: 'fui-table-compact' },
};

export const Dense = {
	args: { density: 'fui-table-dense' },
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
