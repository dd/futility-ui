import { ref } from 'vue';

import { makeRenderer, storyDescription } from '@/sb.stuff.js';
import FMultiSelectCombo from './index.vue';
import ComponentSource from './index.vue?raw';
import { readPropDescriptions } from '../storyPropDescriptions.js';
import { comboArgTypes } from '../comboStorySupport.js';
import { makeComboAppearanceStories } from '../../comboAppearanceStories.js';
import { createLocalHandlers } from '../requestHandlers/index.js';

const cities = [
	{ value: 0, label: 'Belgrade' },
	{ value: 1, label: 'Berlin' },
	{ value: 2, label: 'Paris' },
	{ value: 3, label: 'Rome', disabled: true },
	{ value: 4, label: 'Vienna' },
	{ value: 5, label: 'Warsaw' },
	{ value: 6, label: 'Lisbon' },
];
const localHandlers = createLocalHandlers({ options: cities, multiple: true });

const modelDescriptions = readPropDescriptions(ComponentSource);

export default {
	title: 'Forms/Select/FMultiSelectCombo',
	component: FMultiSelectCombo,
	parameters: { layout: 'centered' },
	render: makeRenderer(['modelValue', 'query', 'open']),
	args: {
		modelValue: [],
		query: '',
		open: false,
		...localHandlers,
		style: 'width: 300px',
		dropdownClass: 'sbfui-select-panel',
	},
	argTypes: {
		...comboArgTypes,
		query: { ...comboArgTypes.query, ...modelDescriptions.query },
		open: { ...comboArgTypes.open, ...modelDescriptions.open },
		modelValue: modelDescriptions.modelValue,
		requestCurrentHandler: {
			...comboArgTypes.requestCurrentHandler,
			table: { category: 'props', type: { summary: '(values, { signal }) => SelectOption[] | Promise<SelectOption[]>' } },
		},
		formatCount: {
			table: { type: { summary: '(count: number) => string' }, defaultValue: { summary: 'Selected: N' } },
		},
		'update:options': {
			description: 'Emits the options in model order when the selection changes or labels load.',
			action: 'update:options',
			control: false,
			table: { category: 'events' },
		},
	},
};

export const Local = {
	parameters: storyDescription('Mark several cities. The list and the search text are kept after each selection.'),
};

export const WithoutClear = {
	parameters: storyDescription('Hide the clear button of an optional field while keeping individual selections editable.'),
	args: { modelValue: [0, 2], showClearButton: false },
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

const appearance = makeComboAppearanceStories(FMultiSelectCombo, () => [], () => [0, 1]);
export const States = appearance.States;
export const Sizes = appearance.Sizes;
export const Scheme = {
	...appearance.Scheme,
	name: 'Scheme (Light/Dark)',
};

export const Remote = {
	parameters: storyDescription('Warsaw and Lisbon are preselected. Their labels arrive through a separate request. Type Ber to mark one more option, or open the next page.'),
	args: {
		modelValue: [5, 6],
		async requestHandler(query, page, { signal }) {
			await new Promise(resolve => setTimeout(resolve, 600));
			signal.throwIfAborted();
			const { options } = await localHandlers.requestHandler(query);
			const pageSize = 3;
			return { options: options.slice((page - 1) * pageSize, page * pageSize), hasNext: page * pageSize < options.length };
		},
		async requestCurrentHandler(values, { signal }) {
			await new Promise(resolve => setTimeout(resolve, 600));
			signal.throwIfAborted();
			return localHandlers.requestCurrentHandler(values);
		},
	},
};

export const SelectionSummary = {
	parameters: storyDescription('Four options are shown as a counter that stays visible while the search is open.'),
	args: { modelValue: [0, 1, 4, 5] },
};

export const SelectedFirst = {
	parameters: storyDescription('Warsaw and Lisbon are pinned to the top until the list closes. Remove a mark or load the next page: the rows keep their position, and matches from the results are not duplicated.'),
	args: { ...Remote.args, selectedFirst: true },
};

export const FormValidation = {
	parameters: storyDescription('Choose several options and click Submit. The form sends one entry per value. Reset restores the initial array.'),
	render: args => ({
		components: { FMultiSelectCombo },
		setup: () => ({
			args,
			values: ref([]),
			submitted: ref(null),
			formValues: form => new FormData(form).getAll('cities'),
		}),
		template: `<form @submit.prevent="submitted = formValues($event.target)" @reset="submitted = null">
			<FMultiSelectCombo v-bind="args" v-model="values" name="cities" required aria-label="Cities" />
			<button type="submit">Submit</button> <button type="reset">Reset</button>
			<pre>{{ submitted }}</pre>
		</form>`,
	}),
};
