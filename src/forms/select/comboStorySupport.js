import { computed, ref } from 'vue';
import { SIZE_CHOICES } from '@/select-kit/constants.js';

export const storyDescription = story => ({ docs: { description: { story } } });

export const comboArgTypes = {
	query: { control: 'text', description: 'Текст поиска. При закрытии списка сбрасывается.' },
	open: { control: 'boolean', description: 'Управляет открытием списка через `v-model:open`.' },
	requestHandler: {
		description: 'Загружает страницу по `(query, page, { signal })`. Возвращает `{ options, hasNext }` или `null`, чтобы скрыть список. Нумерация страниц начинается с 1.',
		control: false,
	},
	id: { description: 'ID поля поиска. Позволяет связать его с внешним `<label for>`.' },
	filterInputID: { description: 'Альтернативный ID поля поиска. Если задан `id`, используется он.' },
	name: { description: 'Имя, под которым выбранное значение отправляется с HTML-формой.' },
	form: { description: 'ID HTML-формы, с которой связано поле.' },
	required: { control: 'boolean', description: 'Требует выбрать опцию для отправки формы и скрывает кнопку очистки.' },
	disabled: { control: 'boolean', description: 'Отключает поле и исключает его значение из отправки формы.' },
	error: { control: 'boolean', description: 'Включает оформление поля с ошибкой.' },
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
};

const comparisonArgs = (args) => computed(() => {
	const { modelValue, query, open, style, ...props } = args;
	return props;
});

export function makeComboAppearanceStories(Combo, empty, sample) {
	const States = {
		parameters: {
			...storyDescription('Пустое и заполненное поле, с ошибкой и без неё. Нижние две строки показывают недоступное поле.'),
			layout: 'padded',
			controls: { exclude: ['modelValue', 'query', 'open', 'style', 'disabled', 'error'] },
		},
		render: args => ({
			components: { Combo },
			setup: () => ({
				selectArgs: comparisonArgs(args),
				columns: [{ label: 'Default', error: false }, { label: 'Error', error: true }],
				rows: ref([
					{ label: 'Default', values: [empty(), empty()] },
					{ label: 'With value', values: [sample(), sample()] },
					{ label: 'Disabled', disabled: true, values: [empty(), empty()] },
					{ label: 'Disabled + value', disabled: true, values: [sample(), sample()] },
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
								<Combo v-bind="selectArgs" v-model="row.values[index]"
									:aria-label="row.label + ', ' + column.label" :disabled="row.disabled" :error="column.error" />
							</td>
						</tr>
					</tbody>
				</table>
			`,
		}),
	};

	const Sizes = {
		parameters: {
			...storyDescription('Размеры s, m и xl. Слева указана высота поля.'),
			layout: 'padded',
			controls: { exclude: ['modelValue', 'query', 'open', 'style', 'size'] },
		},
		render: args => ({
			components: { Combo },
			setup: () => ({
				selectArgs: comparisonArgs(args),
				rows: ref(SIZE_CHOICES.map(size => ({ size, value: empty() }))),
				heights: { s: '37px', m: '42px', xl: '52px' },
			}),
			template: `
				<table class="sbfui-preview-table" style="width: 100%; max-width: 700px; margin-inline: auto">
					<tbody>
						<tr v-for="row in rows" :key="row.size">
							<td class="sbfui-pt-label">{{ heights[row.size] }}</td>
							<th scope="row" class="sbfui-pt-min_label">{{ row.size }}</th>
							<td style="width: 100%">
								<Combo v-bind="selectArgs" v-model="row.value" :size="row.size" :aria-label="'Size ' + row.size" />
							</td>
						</tr>
					</tbody>
				</table>
			`,
		}),
	};

	const Scheme = {
		name: 'Scheme (Light/Dark)',
		parameters: {
			...storyDescription('Светлая тема слева, тёмная справа. Откройте список в каждой колонке, чтобы сравнить оформление панели.'),
			layout: 'fullscreen',
			controls: { exclude: ['modelValue', 'query', 'open', 'style', 'disabled'] },
		},
		render: args => ({
			components: { Combo },
			setup: () => ({
				selectArgs: comparisonArgs(args),
				disabledValue: sample(),
				schemes: ref([{ name: 'light', value: sample() }, { name: 'dark', value: sample() }]),
			}),
			template: `
				<div class="sbpst-scheme_preview sbpst-row">
					<div v-for="scheme in schemes" :key="scheme.name" :class="'sbpst-' + scheme.name">
						<div style="display: grid; gap: 1rem; width: 100%">
							<Combo v-bind="selectArgs" v-model="scheme.value" :disabled="false"
								:aria-label="scheme.name + ' scheme'"
								:dropdown-class="['sbfui-select-panel', 'sbfui-select-panel-' + scheme.name]" />
							<Combo v-bind="selectArgs" :model-value="disabledValue" disabled
								:aria-label="scheme.name + ' scheme, disabled'" />
						</div>
					</div>
				</div>
			`,
		}),
	};

	return { States, Sizes, Scheme };
}
