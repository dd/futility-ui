import { ref } from 'vue';
import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import FPaginationPrevNext from '.';

export default {
	id: 'data-tables-pagination-fpaginationprevnext',
	title: 'Data/Lists & Tables/FPaginationPrevNext',
	component: FPaginationPrevNext,
	args: { pageCount: 4, modelValue: 2 },
	argTypes: { appearance: { control: 'select', options: ['uniform', 'accented'] } },
	render: args => ({
		components: { FPaginationPrevNext },
		setup: () => ({ args, page: ref(args.modelValue) }),
		template: '<FPaginationPrevNext v-bind="args" v-model="page" />',
	}),
};

export const Default = {};

export const LocalizedTexts = {
	args: {
		labels: {
			navigation: 'Pages de résultats',
			previous: 'Précédent',
			next: 'Suivant',
		},
	},
	parameters: { docs: { description: { story: 'Navigate with the French previous and next labels.' } } },
};

export const Accented = { args: { appearance: 'accented' } };

const appearance = makeAppearanceStories(FPaginationPrevNext, {
	States: {
		rows: [
			{ label: 'First page', props: { modelValue: 1 } },
			{ label: 'Last page', props: { modelValue: 4 } },
			{ label: 'Loading previous', props: { loadingDirection: 'previous' } },
			{ label: 'Loading next', props: { loadingDirection: 'next' } },
			{ label: 'Disabled', props: { disabled: true } },
		],
		columns: [
			{ label: 'Uniform', props: { appearance: 'uniform' } },
			{ label: 'Accented', props: { appearance: 'accented' } },
		],
	},
	Scheme: {
		model: 'modelValue',
		rows: [
			[{ props: { appearance: 'uniform' } }],
			[{ props: { appearance: 'accented' } }],
		],
	},
});

export const States = appearance.States;
export const Scheme = { ...appearance.Scheme, name: 'Scheme (Light/Dark)' };
