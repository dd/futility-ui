import { ref } from 'vue';
import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import FPaginationNumbered from '.';

export default {
	title: 'Data/Tables & Pagination/FPaginationNumbered',
	id: 'layout-navigation-fpaginationnumbered',
	component: FPaginationNumbered,
	args: { pageCount: 100, modelValue: 2 },
	render: args => ({
		components: { FPaginationNumbered },
		setup: () => ({ args, page: ref(args.modelValue) }),
		template: '<FPaginationNumbered v-bind="args" v-model="page" />',
	}),
};

export const Default = {};

const appearance = makeAppearanceStories(FPaginationNumbered, {
	States: {
		rows: [
			{ label: 'Near the start' },
			{ label: 'Page 5', props: { modelValue: 5 } },
			{ label: 'Page 7', props: { modelValue: 7 } },
			{ label: 'Last page', props: { modelValue: 100 } },
			{ label: 'Disabled', props: { disabled: true } },
		],
	},
	Scheme: { model: 'modelValue', rows: [[{ initial: () => 7 }]] },
});

export const States = appearance.States;
export const Scheme = { ...appearance.Scheme, name: 'Scheme (Light/Dark)' };
