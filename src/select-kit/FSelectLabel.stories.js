import FSelectLabel from './FSelectLabel.vue';

export default {
	title: 'Internal/Select kit/Parts/FSelectLabel',
	component: FSelectLabel,
	argTypes: {
		style: { description: 'CSS styles of the outer label.', table: { category: 'attributes' } },
		default: {
			name: '#default',
			description: 'Replaces the label, the counter or the placeholder. Called without arguments.',
			control: false,
			table: { category: 'slots', type: { summary: 'vnode' } },
		},
	},
	args: {
		options: [],
		placeholder: 'Choose a department',
	},
	decorators: [() => ({ template: '<div style="width: 14rem"><story /></div>' })],
};


export const Placeholder = {};

export const Single = {
	args: {
		options: [{ value: 'design', label: 'Design' }],
	},
};

export const Multiple = {
	args: {
		options: [
			...Single.args.options,
			{ value: 'support', label: 'Support' },
		],
	},
};

export const LongLabel = {
	args: {
		options: [{ value: 'research', label: 'User research and product development' }],
	},
};

export const ManySelected = {
	args: {
		style: { width: '200px' },
		options: Array.from(
			{ length: 10 },
			(_, index) => ({ value: index, label: `Department ${index + 1}` }),
		),
	},
};

export const MissingLabel = {
	args: {
		options: [{ value: 0 }, { value: false, label: '' }],
	},
};

export const LocalizedCount = {
	args: {
		...ManySelected.args,
		formatCount: (count) => `${count} selected`,
	},
};

export const ObjectWithoutLabel = {
	args: {
		options: [{ value: { id: 42 } }],
	},
};
