import { computed, ref } from 'vue';

import { SIZE_CHOICES } from '@/select-kit/constants.js';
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
		modelValue: { description: 'Значение выбранной опции. `null` означает, что ничего не выбрано.' },
		query: { description: 'Текст поиска. При закрытии списка сбрасывается.' },
		open: { description: 'Управляет открытием списка через `v-model:open`.' },
		requestHandler: {
			description: 'Загружает страницу по `(query, page, { signal })`. Возвращает `{ options, hasNext }` или `null`, чтобы скрыть список. Нумерация страниц начинается с 1.',
			control: false,
		},
		requestCurrentHandler: {
			description: 'Восстанавливает опцию для заданного значения по `(value, { signal })`, если её ещё нет среди загруженных результатов.',
			control: false,
		},
		selectedFirst: {
			description: 'При пустом поиске показывает известную выбранную опцию первой. Если та же опция загружается позже, обновляет верхнюю строку. При вводе запроса сохраняется порядок хендлера.',
		},
		id: { description: 'ID поля поиска. Позволяет связать его с внешним `<label for>`.' },
		filterInputID: { description: 'Альтернативный ID поля поиска. Если задан `id`, используется он.' },
		name: { description: 'Имя, под которым выбранное значение отправляется с HTML-формой.' },
		form: { description: 'ID HTML-формы, с которой связано поле.' },
		required: { description: 'Требует выбрать опцию для отправки формы и скрывает кнопку очистки.' },
		disabled: { description: 'Отключает поле и исключает его значение из отправки формы.' },
		error: { description: 'Включает оформление поля с ошибкой.' },
		placeholderLabel: { description: 'Подсказка в закрытом поле, пока ничего не выбрано.' },
		placeholderFilter: { description: 'Подсказка в пустом поле поиска при открытии списка.' },
		size: { description: 'Размер поля.', options: SIZE_CHOICES, control: 'select' },
		texts: {
			description: 'Переопределяет тексты интерфейса. Поддерживаются `noOptions`, `loading`, `requestError`, `retry`, `loadMore`, `clearButtonAriaLabel` и `clearButtonTitle`.',
		},
		dropdownClass: { description: 'Дополнительные CSS-классы выпадающей панели.' },
		teleportTo: { description: 'CSS-селектор или DOM-элемент для монтирования панели. По умолчанию `body`.' },
		isValueEqual: {
			description: 'Функция сравнения значений. Используется при определении выбранной строки и объединении страниц.',
			control: false,
		},
		serializeValue: {
			description: 'Преобразует выбранное значение в строку для HTML-формы. Объекты по умолчанию отправляются как JSON.',
			control: false,
		},
		style: { description: 'Стили внешнего контейнера.', table: { category: 'attributes' } },
		'update:modelValue': {
			description: 'Передаёт новое значение при выборе или очистке.',
			action: 'update:modelValue',
			control: false,
			table: { category: 'events' },
		},
		'update:query': {
			description: 'Передаёт новый текст поиска.',
			action: 'update:query',
			control: false,
			table: { category: 'events' },
		},
		'update:open': {
			description: 'Передаёт новое состояние открытия.',
			action: 'update:open',
			control: false,
			table: { category: 'events' },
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

const storyDescription = story => ({ docs: { description: { story } } });

export const SelectedFirst = {
	parameters: storyDescription('При пустом поиске Paris отображается первым. Введите r, чтобы увидеть исходный порядок совпадений: Belgrade, Berlin, Paris, Rome.'),
	args: { modelValue: 2, selectedFirst: true },
};

const comparisonArgs = (args) => computed(() => {
	const { modelValue, query, open, style, ...props } = args;
	return props;
});

export const States = {
	parameters: {
		...storyDescription('Пустое и заполненное поле, с ошибкой и без неё. Нижние две строки показывают недоступное поле.'),
		layout: 'padded',
		controls: { exclude: ['modelValue', 'query', 'open', 'style', 'disabled', 'error'] },
	},
	render: args => ({
		components: { FSelectCombo },
		setup: () => ({
			selectArgs: comparisonArgs(args),
			columns: [{ label: 'Default', error: false }, { label: 'Error', error: true }],
			rows: ref([
				{ label: 'Default', values: [null, null] },
				{ label: 'With value', values: [0, 0] },
				{ label: 'Disabled', disabled: true, values: [null, null] },
				{ label: 'Disabled + value', disabled: true, values: [0, 0] },
			]),
		}),
		template: `
			<table class="sbfui-preview-table" style="width: 100%; table-layout: fixed">
				<colgroup><col style="width: 6rem"><col><col></colgroup>
				<thead>
					<tr>
						<td></td>
						<th v-for="column in columns" :key="column.label" scope="col" class="sbfui-pt-min_label">{{ column.label }}</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="row in rows" :key="row.label">
						<th scope="row" class="sbfui-pt-min_label">{{ row.label }}</th>
						<td v-for="(column, index) in columns" :key="column.label">
							<FSelectCombo v-bind="selectArgs" v-model="row.values[index]"
								:aria-label="row.label + ', ' + column.label" :disabled="row.disabled" :error="column.error" />
						</td>
					</tr>
				</tbody>
			</table>
		`,
	}),
};

export const Sizes = {
	parameters: {
		...storyDescription('Размеры s, m и xl. Слева указана высота поля.'),
		layout: 'padded',
		controls: { exclude: ['modelValue', 'query', 'open', 'style', 'size'] },
	},
	render: args => ({
		components: { FSelectCombo },
		setup: () => ({
			selectArgs: comparisonArgs(args),
			rows: ref(SIZE_CHOICES.map(size => ({ size, value: null }))),
			heights: { s: '37px', m: '42px', xl: '52px' },
		}),
		template: `
			<table class="sbfui-preview-table" style="width: 100%; max-width: 700px; margin-inline: auto">
				<tbody>
					<tr v-for="row in rows" :key="row.size">
						<td class="sbfui-pt-label">{{ heights[row.size] }}</td>
						<th scope="row" class="sbfui-pt-min_label">{{ row.size }}</th>
						<td style="width: 100%">
							<FSelectCombo v-bind="selectArgs" v-model="row.value" :size="row.size" :aria-label="'Size ' + row.size" />
						</td>
					</tr>
				</tbody>
			</table>
		`,
	}),
};

export const Scheme = {
	name: 'Scheme (Light/Dark)',
	parameters: {
		...storyDescription('Светлая тема слева, тёмная справа. Откройте список в каждой колонке, чтобы сравнить оформление панели.'),
		layout: 'fullscreen',
		controls: { exclude: ['modelValue', 'query', 'open', 'style', 'disabled'] },
	},
	render: args => ({
		components: { FSelectCombo },
		setup: () => ({
			selectArgs: comparisonArgs(args),
			schemes: ref([{ name: 'light', value: 0 }, { name: 'dark', value: 0 }]),
		}),
		template: `
			<div class="sbpst-scheme_preview sbpst-row">
				<div v-for="scheme in schemes" :key="scheme.name" :class="'sbpst-' + scheme.name">
					<div style="display: grid; gap: 1rem; width: 100%">
						<FSelectCombo v-bind="selectArgs" v-model="scheme.value" :disabled="false"
							:aria-label="scheme.name + ' scheme'"
							:dropdown-class="['sbfui-select-panel', 'sbfui-select-panel-' + scheme.name]" />
						<FSelectCombo v-bind="selectArgs" :model-value="0" disabled
							:aria-label="scheme.name + ' scheme, disabled'" />
					</div>
				</div>
			</div>
		`,
	}),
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
