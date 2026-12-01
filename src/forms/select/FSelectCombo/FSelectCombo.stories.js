import { computed, ref } from 'vue';

import { comboArgTypes, makeComboAppearanceStories, storyDescription } from '../comboStorySupport.js';
import FSelectCombo from './index.vue';
import Readme from './README.md?raw';
import { makeRenderer } from '@/sb.stuff.js';
import { createLocalHandlers } from '../requestHandlers/index.js';

const cities = [
	{ value: 0, label: 'Belgrade' },
	{ value: 1, label: 'Berlin' },
	{ value: 2, label: 'Paris' },
	{ value: 3, label: 'Rome', disabled: true },
];

export default {
	title: 'Forms/Select/FSelectCombo',
	component: FSelectCombo,
	tags: ['autodocs'],
	parameters: {
		layout: 'centered',
		docs: { description: { component: Readme.replace(/^# .+\n/, '') } },
	},
	render: makeRenderer(['modelValue', 'query', 'open']),
	args: { modelValue: null, query: '', open: false, ...createLocalHandlers({ options: cities }), style: 'width: 300px', dropdownClass: 'sbfui-select-panel' },
	argTypes: {
		...comboArgTypes,
		modelValue: { description: 'Значение выбранной опции. `null` означает, что ничего не выбрано.' },
		requestCurrentHandler: {
			description: 'Восстанавливает опцию для заданного значения по `(value, { signal })`, если её ещё нет среди загруженных результатов.',
			control: false,
		},
		selectedFirst: {
			description: 'При пустом поиске показывает известную выбранную опцию первой. Если та же опция загружается позже, обновляет верхнюю строку. При вводе запроса сохраняется порядок хендлера.',
		},
		'update:option': {
			description: 'Передаёт данные текущей опции при их изменении. При очистке передаёт `null`.',
			action: 'update:option',
			control: false,
			table: { category: 'events' },
		},
	},
};

export const Local = {
	parameters: { docs: { description: { story: 'Введите часть названия города и выберите строку стрелками и Enter.' } } },
};

export const SelectedFirst = {
	parameters: storyDescription('При пустом поиске Paris отображается первым. Введите r, чтобы увидеть исходный порядок совпадений: Belgrade, Berlin, Paris, Rome.'),
	args: { modelValue: 2, selectedFirst: true },
};

const appearance = makeComboAppearanceStories(FSelectCombo, () => null, () => 0);
export const States = appearance.States;
export const Sizes = appearance.Sizes;
export const Scheme = appearance.Scheme;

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
	parameters: storyDescription('Прокрутите список до конца или нажмите Load more. Следующая страница добавляется к уже видимым опциям. Warsaw показана первой по данным requestCurrentHandler. После догрузки она остаётся единственной строкой.'),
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
	parameters: storyDescription('Откройте поле, чтобы увидеть загрузку первой страницы. Затем введите запрос, например Ber, или слово без совпадений. Ответ приходит через 1,5 секунды.'),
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
	parameters: storyDescription('Введите lin. Режим Contains находит Berlin, а Starts with показывает пустой результат. Нажмите Alt+1 или Alt+2 в самом поле, чтобы сменить правило при открытом списке.'),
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

export const Retry = retryStory(1, 'Первый запрос завершится ошибкой. Кнопка Retry повторяет запрос и показывает результат.');

export const RetryNextPage = retryStory(2, 'Нажмите Load more или стрелку вниз на последней опции. После ошибки повторите действие стрелкой вниз или кнопкой Retry.');
