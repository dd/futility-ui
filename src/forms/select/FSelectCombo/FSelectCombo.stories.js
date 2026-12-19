import { computed, ref } from 'vue';

import { comboArgTypes } from '../comboStorySupport.js';
import { makeComboAppearanceStories } from '../../comboAppearanceStories.js';
import FSelectCombo from './index.vue';
import ComponentSource from './index.vue?raw';
import { readPropDescriptions } from '../storyPropDescriptions.js';
import { makeRenderer, storyDescription } from '@/sb.stuff.js';
import { createLocalHandlers } from '../requestHandlers/index.js';

const cities = [
	{ value: 0, label: 'Belgrade' },
	{ value: 1, label: 'Berlin' },
	{ value: 2, label: 'Paris' },
	{ value: 3, label: 'Rome', disabled: true },
];

const modelDescriptions = readPropDescriptions(ComponentSource);

export default {
	title: 'Forms/Select/FSelectCombo',
	component: FSelectCombo,
	parameters: { layout: 'centered' },
	render: makeRenderer(['modelValue', 'query', 'open']),
	args: { modelValue: null, query: '', open: false, ...createLocalHandlers({ options: cities }), style: 'width: 300px', dropdownClass: 'sbfui-select-panel' },
	argTypes: {
		...comboArgTypes,
		query: { ...comboArgTypes.query, ...modelDescriptions.query },
		open: { ...comboArgTypes.open, ...modelDescriptions.open },
		modelValue: {
			...modelDescriptions.modelValue,
			table: { category: 'props', type: { summary: 'unknown' }, defaultValue: { summary: 'null' } },
		},
		'update:option': {
			description: 'Emits the data of the current option when it changes. Emits `null` when cleared.',
			action: 'update:option',
			control: false,
			table: { category: 'events' },
		},
	},
};

export const Local = {
	parameters: { docs: { description: { story: 'Type part of a city name and choose a row with the arrow keys and Enter.' } } },
};

export const WithoutClear = {
	parameters: storyDescription('Hide the clear button of an optional field while keeping the choice editable.'),
	args: { modelValue: 2, showClearButton: false },
};

export const LocalizedTexts = {
	args: {
		texts: {
			noOptions: 'Aucun résultat',
			clearButtonAriaLabel: 'Effacer la sélection',
			clearButtonTitle: 'Effacer',
		},
	},
	parameters: { docs: { description: { story: 'Type zzz to see the French empty message. Hover over the clear button to see its title.' } } },
};

export const SelectedFirst = {
	parameters: storyDescription('With an empty search, Paris is shown first. Type r to see the original order of matches: Belgrade, Berlin, Paris, Rome.'),
	args: { modelValue: 2, selectedFirst: true },
};

const appearance = makeComboAppearanceStories(FSelectCombo, () => null, () => 0);
export const States = appearance.States;
export const Sizes = appearance.Sizes;
export const Scheme = {
	...appearance.Scheme,
	name: 'Scheme (Light/Dark)',
};

const cityOptions = [
	...cities,
	...['Amsterdam', 'Athens', 'Barcelona', 'Brussels', 'Budapest', 'Copenhagen',
		'Dublin', 'Helsinki', 'Lisbon', 'London', 'Madrid', 'Oslo', 'Prague',
		'Stockholm', 'Vienna', 'Warsaw'].map((label, index) => ({ value: index + 4, label })),
];

const waitForResponse = async (delay, signal) => {
	await new Promise(resolve => setTimeout(resolve, delay));
	signal.throwIfAborted();
};

export const Paged = {
	parameters: storyDescription('Scroll the list to the end or click Load more. Warsaw is already shown first. After more rows load, it stays on top and appears in the list only once.'),
	args: {
		dropdownClass: ['sbfui-select-panel', 'sbfui-combo-paged'],
		requestHandler: async (query, page, { signal }) => {
			await waitForResponse(450, signal);
			const matches = cityOptions.filter(city => city.label.toLowerCase().includes(query.toLowerCase()));
			const pageSize = 10;
			return { options: matches.slice((page - 1) * pageSize, page * pageSize), hasNext: page * pageSize < matches.length };
		},
		requestCurrentHandler: async value => cityOptions.find(city => city.value === value),
		modelValue: 19,
		selectedFirst: true,
	},
};

export const Loading = {
	parameters: storyDescription('Open the field to see the first page load. Then type a query such as Ber, or a word with no matches. The response arrives after 1.5 seconds.'),
	args: {
		requestHandler: async (query, _page, { signal }) => {
			await waitForResponse(1500, signal);
			return filterBy(query, (label, search) => label.includes(search));
		},
	},
};

const filterBy = (query, match) => {
	const search = (query ?? '').trim().toLowerCase();
	return {
		options: cities.filter(city => match(city.label.toLowerCase(), search)),
		hasNext: false,
	};
};

export const ChangeRequestHandler = {
	parameters: storyDescription('Type lin. Contains mode finds Berlin, while Starts with shows an empty result. Press Alt+1 or Alt+2 in the field itself to change the rule while the list is open.'),
	render: args => ({
		components: { FSelectCombo },
		setup() {
			const startsWith = ref(false);
			const value = ref(args.modelValue);
			const contains = query => filterBy(query, (label, search) => label.includes(search));
			const starts = query => filterBy(query, (label, search) => label.startsWith(search));
			const switchHandler = (event) => {
				if (!event.altKey || !['Digit1', 'Digit2'].includes(event.code)) return;
				event.preventDefault();
				startsWith.value = event.code === 'Digit2';
			};
			return { args, startsWith, value, switchHandler, handler: computed(() => startsWith.value ? starts : contains) };
		},
		template: `
			<div @keydown="switchHandler">
				<label style="display: block; margin-bottom: 12px">
					<input v-model="startsWith" type="checkbox"> Starts with
				</label>
				<FSelectCombo v-bind="args" v-model="value" :request-handler="handler" />
			</div>
		`,
	}),
};

const retryStory = (failedPage, description) => ({
	parameters: storyDescription(description),
	render: args => ({
		components: { FSelectCombo },
		setup() {
			let failed = false;
			const value = ref(args.modelValue);
			const request = async (query, page, { signal }) => {
				await waitForResponse(400, signal);
				if (!failed && page === failedPage) {
					failed = true;
					throw new Error('Service unavailable');
				}
				const { options } = filterBy(query, (label, search) => label.includes(search));
				const pageSize = 2;
				return { options: options.slice((page - 1) * pageSize, page * pageSize), hasNext: page * pageSize < options.length };
			};
			return { args, value, request };
		},
		template: '<FSelectCombo v-bind="args" v-model="value" :request-handler="request" />',
	}),
});

export const Retry = retryStory(1, 'The first request fails. The Retry button repeats the request and shows the result.');

export const RetryNextPage = retryStory(2, 'Click Load more or press the down arrow on the last option. After the error, repeat the action with the down arrow or the Retry button.');
