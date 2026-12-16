import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import FPaginationMore from '.';

export default {
	title: 'Data/Tables & Pagination/FPaginationMore',
	id: 'layout-navigation-fpaginationmore',
	component: FPaginationMore,
	args: { hasMore: true },
};

export const Default = {};

const appearance = makeAppearanceStories(FPaginationMore, {
	States: {
		rows: [
			{ label: 'Ready' },
			{ label: 'Loading', props: { loading: true } },
			{ label: 'Disabled', props: { disabled: true } },
			{ label: 'Complete', props: { hasMore: false } },
		],
	},
	Scheme: {},
});

export const States = appearance.States;
export const Scheme = { ...appearance.Scheme, name: 'Scheme (Light/Dark)' };
