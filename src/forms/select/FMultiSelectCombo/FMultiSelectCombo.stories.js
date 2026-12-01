import { ref } from 'vue';

import { makeRenderer } from '@/sb.stuff.js';
import FMultiSelectCombo from './index.vue';
import Readme from './README.md?raw';
import { comboArgTypes, makeComboAppearanceStories, storyDescription } from '../comboStorySupport.js';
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

export default {
	title: 'Forms/Select/FMultiSelectCombo',
	component: FMultiSelectCombo,
	tags: ['autodocs'],
	parameters: {
		layout: 'centered',
		docs: { description: { component: Readme.replace(/^# .+\n/, '') } },
	},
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
		modelValue: { control: 'object', description: 'Массив выбранных значений в порядке выбора.' },
		requestCurrentHandler: {
			description: 'Восстанавливает подписи выбранных значений за один вызов. Получает массив значений и `{ signal }`, возвращает массив найденных опций.',
			control: false,
		},
		selectedFirst: {
			description: 'При пустом поиске показывает сверху опции, выбранные на момент открытия списка. Новые отметки изменят порядок при следующем открытии.',
			control: 'boolean',
		},
		formatCount: {
			description: 'Форматирует сводку при четырёх и более выбранных опциях.',
			control: false,
		},
		'update:options': {
			description: 'Передаёт опции в порядке модели при изменении выбора или загрузке подписей.',
			action: 'update:options',
			control: false,
			table: { category: 'events' },
		},
	},
};

export const Local = {
	parameters: storyDescription('Отметьте несколько городов. Список и текст поиска сохраняются при каждом выборе.'),
};

const appearance = makeComboAppearanceStories(FMultiSelectCombo, () => [], () => [0, 1]);
export const States = appearance.States;
export const Sizes = appearance.Sizes;
export const Scheme = appearance.Scheme;

export const Remote = {
	parameters: storyDescription('Warsaw и Lisbon выбраны заранее. Их подписи приходят отдельным запросом. Введите Ber, чтобы отметить ещё одну опцию, или откройте следующую страницу.'),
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
	parameters: storyDescription('Четыре опции показываются счётчиком, который остаётся виден при открытом поиске.'),
	args: { modelValue: [0, 1, 4, 5] },
};

export const SelectedFirst = {
	parameters: storyDescription('Warsaw и Lisbon закреплены сверху до закрытия списка. Снимите отметку или загрузите следующую страницу: строки сохранят положение, а совпадения из выдачи не продублируются.'),
	args: { ...Remote.args, selectedFirst: true },
};

export const FormValidation = {
	parameters: storyDescription('Выберите несколько опций и нажмите Submit. Форма отправляет по одной записи на значение. Reset восстанавливает начальный массив.'),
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
