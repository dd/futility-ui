import { computed, markRaw, ref } from 'vue';

import { makeRenderer } from '@/sb.stuff.js';
import FMultiSelect from './index.vue';
import ComponentSource from './index.vue?raw';
import { readPropDescriptions } from '../storyPropDescriptions.js';
import { SIZE_CHOICES } from './constants.js';


const OPTIONS = [
	{ value: 'design', label: 'Design' },
	{ value: 'development', label: 'Development' },
	{ value: 'analytics', label: 'Analytics' },
	{ value: 'support', label: 'Support', disabled: true },
	{ value: 'marketing', label: 'Marketing' },
	{ value: 'operations', label: 'Operations' },
];

const SIZE_HEIGHTS = { s: '37px', m: '42px', xl: '52px' };

const comparisonArgs = (args) => computed(() => {
	const { modelValue, open, style, ...props } = args;
	return props;
});

const GROUPED_OPTIONS = [
	{
		key: 'product',
		label: 'Product',
		options: [
			{ value: 'design', label: 'Design', description: 'Research and interface design' },
			{ value: 'development', label: 'Development', description: 'Web and platform engineering' },
			{ value: 'analytics', label: 'Analytics', description: 'Product and business insights' },
		],
	},
	{
		key: 'business',
		label: 'Business operations',
		options: [
			{ value: 'support', label: 'Support', description: 'Customer support', disabled: true },
			{ value: 'marketing', label: 'Marketing', description: 'Growth and communications' },
			{ value: 'operations', label: 'Operations', description: 'Internal operations' },
		],
	},
	{
		key: 'empty',
		label: 'Empty group',
		options: [],
	},
];

const RichOption = markRaw({
	name: 'FMultiSelectRichOption',
	props: {
		option: Object,
		selected: Boolean,
		active: Boolean,
		disabled: Boolean,
		group: Object,
	},
	computed: {
		initials() {
			return this.option.label
				.split(/\s+/)
				.map((part) => part[0])
				.join('')
				.slice(0, 2);
		},
	},
	template: `
		<span style="display: flex; align-items: center; gap: 10px; min-width: 0;">
			<span
				aria-hidden="true"
				style="
					display: grid;
					place-items: center;
					width: 28px;
					height: 28px;
					flex: 0 0 28px;
					border-radius: 999px;
					background: color-mix(in srgb, currentColor 12%, transparent);
					font-size: 10px;
					font-weight: 700;
				"
			>{{ initials }}</span>
			<span style="display: block; min-width: 0;">
				<span style="display: block; font-weight: 500;">{{ option.label }}</span>
				<span style="display: block; margin-top: 3px; opacity: .7; font-size: 12px;">
					{{ option.description }}
				</span>
			</span>
		</span>
	`,
});


const modelDescriptions = readPropDescriptions(ComponentSource);

export default {
	title: 'Forms/Select/FMultiSelect',
	component: FMultiSelect,
	parameters: {
		layout: 'centered',
	},
	argTypes: {
		modelValue: {
			...modelDescriptions.modelValue,
			table: { category: 'props', type: { summary: 'array' } },
		},
		open: {
			...modelDescriptions.open,
			control: 'boolean',
			table: { category: 'props', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
		},
		size: {
			options: SIZE_CHOICES,
			control: 'select',
		},
		density: {
			options: [ 'default', 'compact' ],
			control: 'select',
		},
		optionComponent: {
			control: false,
			table: { type: { summary: 'Component' } },
		},
		class: { description: 'CSS-классы внешней рамки поля.', table: { category: 'attributes' } },
		style: { description: 'Стили внешней рамки поля.', table: { category: 'attributes' } },
		'update:modelValue': {
			description: 'Передаёт обновлённый массив после выбора или очистки.',
			action: 'update:modelValue',
			control: false,
			table: { category: 'events', type: { summary: '(values: unknown[])' } },
		},
		'update:open': {
			description: 'Передаёт новое состояние открытия панели.',
			action: 'update:open',
			control: false,
			table: { category: 'events', type: { summary: '(open: boolean)' } },
		},
		value: {
			name: '#value',
			description: 'Заменяет подпись выбранных опций или подсказку в поле.',
			control: false,
			table: { category: 'slots', type: { summary: '{ values, options, open, clear }' } },
		},
		option: {
			name: '#option',
			description: 'Заменяет содержимое строки. Вызов toggle(option) переключает её отметку.',
			control: false,
			table: { category: 'slots', type: { summary: '{ option, selected, active, disabled, group, toggle }' } },
		},
		indicator: {
			name: '#indicator',
			description: 'Заменяет отметку перед подписью опции.',
			control: false,
			table: { category: 'slots', type: { summary: '{ option, selected, active, disabled, group }' } },
		},
		'group-label': {
			name: '#group-label',
			description: 'Заменяет заголовок группы. index указывает позицию группы в отображаемом списке.',
			control: false,
			table: { category: 'slots', type: { summary: '{ group, index }' } },
		},
		empty: {
			name: '#empty',
			description: 'Заменяет сообщение пустого списка. Слот без параметров.',
			control: false,
			table: { category: 'slots', type: { summary: 'vnode' } },
		},
		'slot:loading': {
			name: '#loading',
			description: 'Заменяет статус загрузки. Слот без параметров.',
			control: false,
			table: { category: 'slots', type: { summary: 'vnode' } },
		},
		'before-options': {
			name: '#before-options',
			description: 'Добавляет содержимое перед списком опций, например действие «Выбрать все».',
			control: false,
			table: { category: 'slots', type: { summary: '{ values, options, open, clear, close }' } },
		},
		'after-options': {
			name: '#after-options',
			description: 'Добавляет содержимое после списка опций, например кнопку сброса.',
			control: false,
			table: { category: 'slots', type: { summary: '{ values, options, open, clear, close }' } },
		},
		'expose:open': {
			name: 'open()',
			description: 'Открывает выпадающую панель и переводит фокус в список. Доступен в кастомном режиме.',
			control: false,
			table: { category: 'expose', type: { summary: '() => void' } },
		},
		close: {
			name: 'close()',
			description: 'Закрывает панель. restoreFocus: true возвращает фокус на кнопку.',
			control: false,
			table: { category: 'expose', type: { summary: '(options?: { restoreFocus?: boolean }) => void' } },
		},
		focus: {
			name: 'focus()',
			description: 'Переводит фокус на кнопку или на нативный select.',
			control: false,
			table: { category: 'expose', type: { summary: '() => void' } },
		},
		clear: {
			name: 'clear()',
			description: 'Очищает включённое необязательное поле, закрывает панель и возвращает фокус.',
			control: false,
			table: { category: 'expose', type: { summary: '() => void' } },
		},
	},
	render: makeRenderer([ 'modelValue', 'open' ]),
	args: {
		modelValue: [ 'design', 'development' ],
		open: false,
		optionList: OPTIONS,
		placeholder: 'Select departments',
		emptyText: 'No departments',
		loadingText: 'Loading departments…',
		size: 'm',
		disabled: false,
		required: false,
		error: false,
		loading: false,
		density: 'default',
		name: 'departments',
		dropdownClass: 'sbfui-select-panel',
		style: 'width: 320px;',
	},
};


export const Default = {
	parameters: { docs: { description: { story: 'Список остаётся открытым, пока вы отмечаете строки. Повторное нажатие снимает отметку.' } } },
};

export const Loading = {
	parameters: { docs: { description: { story: 'Пока список пуст, поле показывает placeholder. Откройте панель, чтобы увидеть статус загрузки.' } } },
	args: {
		optionList: [],
		modelValue: [],
		loading: true,
	},
};

export const Compact = {
	parameters: { docs: { description: { story: 'Компактные строки списка при обычном размере поля. Откройте панель, чтобы сравнить с обычной плотностью.' } } },
	args: {
		density: 'compact',
	},
};

export const Grouped = {
	parameters: { docs: { description: { story: 'Отметки в разных группах принадлежат одной модели. Support недоступна, стрелки её пропускают, пустая группа не показывается.' } } },
	args: {
		optionList: GROUPED_OPTIONS,
		modelValue: [ 'development', 'marketing' ],
	},
};

export const CustomOptionComponent = {
	parameters: { docs: { description: { story: 'Компонент строки добавляет инициалы и описание отдела.' } } },
	args: {
		optionList: GROUPED_OPTIONS,
		modelValue: [ 'development' ],
		optionComponent: RichOption,
		nativeOnMobile: false,
		style: 'width: 380px;',
	},
};

export const OptionSlotOverride = {
	parameters: { docs: { description: { story: 'Слоты меняют заголовки групп и подписи отмеченных строк.' } } },
	render: (args) => {
		return {
			name: 'FMultiSelectOptionSlotStory',
			components: { FMultiSelect },
			setup() {
				const selected = ref([...args.modelValue]);
				return { args, selected };
			},
			template: `
				<FMultiSelect v-bind="args" v-model="selected">
					<template #group-label="{ group }">
						{{ group.label }} · {{ group.options.length }}
					</template>
					<template #option="{ option, selected: isSelected }">
						<span style="display: flex; justify-content: space-between; gap: 12px; width: 100%;">
							<span>{{ option.label }}</span>
							<small style="opacity: .7;">{{ isSelected ? 'Included' : option.description }}</small>
						</span>
					</template>
				</FMultiSelect>
			`,
		};
	},
	args: {
		optionList: GROUPED_OPTIONS,
		modelValue: [ 'analytics' ],
		nativeOnMobile: false,
		style: 'width: 400px;',
	},
};

export const CustomValue = {
	parameters: { docs: { description: { story: 'Слот value заменяет стандартную подпись поля: здесь показана первая выбранная опция и число остальных.' } } },
	args: { modelValue: [ 'design', 'development', 'analytics' ], nativeOnMobile: false },
	render: (args) => {
		return {
			name: 'FMultiSelectCustomValueStory',
			components: { FMultiSelect },
			setup() {
				const selected = ref([...args.modelValue]);
				return { args, selected };
			},
			template: `
				<FMultiSelect v-bind="args" v-model="selected">
					<template #value="{ options }">
						<template v-if="options.length">
							{{ options[0].label }}<template v-if="options.length > 1"> +{{ options.length - 1 }}</template>
						</template>
						<template v-else>{{ args.placeholder }}</template>
					</template>
				</FMultiSelect>
			`,
		};
	},
};

export const States = {
	parameters: {
		layout: 'padded',
		controls: { exclude: [ 'modelValue', 'open', 'style', 'disabled', 'error' ] },
		docs: { description: { story: 'Обычное поле и поле с ошибкой, с выбранным значением и без него. Нижние две строки показывают те же варианты для недоступного поля.' } },
	},
	args: { nativeOnMobile: false },
	render: (args) => ({
		components: { FMultiSelect },
		setup() {
			const columns = [
				{ label: 'Default', error: false },
				{ label: 'Error', error: true },
			];
			const selectedValue = OPTIONS[0].value;
			const rows = ref([
				{ label: 'Default', disabled: false, values: [ [], [] ] },
				{ label: 'With value', disabled: false, values: [ [selectedValue], [selectedValue] ] },
				{ label: 'Disabled', disabled: true, values: [ [], [] ] },
				{ label: 'Disabled + value', disabled: true, values: [ [selectedValue], [selectedValue] ] },
			]);
			return { columns, rows, selectArgs: comparisonArgs(args) };
		},
		template: `
			<table class="sbfui-preview-table" style="width: 100%; table-layout: fixed">
				<colgroup><col style="width: 5rem"><col><col></colgroup>
				<thead>
					<tr>
						<td></td>
						<th v-for="column in columns" :key="column.label" scope="col" class="sbfui-pt-min_label">{{ column.label }}</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="row in rows" :key="row.label">
						<th scope="row" class="sbfui-pt-min_label" style="padding: 8px; text-align: left">{{ row.label }}</th>
						<td v-for="(column, index) in columns" :key="column.label">
							<FMultiSelect
								v-bind="selectArgs"
								v-model="row.values[index]"
								:aria-label="row.label + ', ' + column.label"
								:disabled="row.disabled"
								:error="column.error"
							/>
						</td>
					</tr>
				</tbody>
			</table>
		`,
	}),
};

export const Sizes = {
	parameters: {
		layout: 'padded',
		controls: { exclude: [ 'modelValue', 'open', 'style', 'size' ] },
		docs: { description: { story: 'Сравнение размеров s, m и xl. Слева указана высота поля в пикселях.' } },
	},
	args: { nativeOnMobile: false },
	render: (args) => ({
		components: { FMultiSelect },
		setup() {
			const rows = ref(SIZE_CHOICES.map(size => ({ size, value: [] })));
			return { rows, heights: SIZE_HEIGHTS, selectArgs: comparisonArgs(args) };
		},
		template: `
			<table class="sbfui-preview-table" style="width: 100%; max-width: 700px; margin-inline: auto">
				<colgroup><col style="width: 3rem"><col style="width: 2rem"><col></colgroup>
				<tbody>
					<tr v-for="row in rows" :key="row.size">
						<td class="sbfui-pt-label">{{ heights[row.size] }}</td>
						<th scope="row" class="sbfui-pt-min_label">{{ row.size }}</th>
						<td>
							<FMultiSelect
								v-bind="selectArgs"
								v-model="row.value"
								:aria-label="'Size ' + row.size"
								:size="row.size"
							/>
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
		layout: 'fullscreen',
		controls: { exclude: [ 'modelValue', 'open', 'style', 'disabled' ] },
		docs: { description: { story: 'Светлая тема слева, тёмная справа. В каждой теме можно открыть активный селект и сравнить оформление поля и списка. Нижнее поле недоступно.' } },
	},
	args: { nativeOnMobile: false },
	render: (args) => ({
		components: { FMultiSelect },
		setup() {
			const schemes = ref([
				{ name: 'light', value: [] },
				{ name: 'dark', value: [] },
			]);
			return { schemes, selectArgs: comparisonArgs(args) };
		},
		template: `
			<div class="sbpst-scheme_preview sbpst-row">
				<div
					v-for="scheme in schemes"
					:key="scheme.name"
					:class="'sbpst-' + scheme.name"
				>
					<table class="sbfui-preview-table" style="width: 100%">
						<tbody>
							<tr><td>
								<FMultiSelect
									v-bind="selectArgs"
									v-model="scheme.value"
									:aria-label="scheme.name + ' scheme'"
									:disabled="false"
									:dropdown-class="[selectArgs.dropdownClass, 'sbfui-select-panel-' + scheme.name]"
								/>
							</td></tr>
							<tr><td>
								<FMultiSelect
									v-bind="selectArgs"
									:aria-label="scheme.name + ' scheme, disabled'"
									:dropdown-class="[selectArgs.dropdownClass, 'sbfui-select-panel-' + scheme.name]"
									disabled
								/>
							</td></tr>
						</tbody>
					</table>
				</div>
			</div>
		`,
	}),
};


export const SelectedFirst = {
	parameters: { docs: { description: { story: 'Отмеченные строки, в том числе из разных групп, выводятся наверх без заголовка группы. Отметки в открытом списке порядок не меняют, он пересчитывается при следующем открытии.' } } },
	args: { selectedFirst: true, optionList: GROUPED_OPTIONS, modelValue: [ 'operations', 'analytics' ], nativeOnMobile: false },
};

export const SelectionSummary = {
	parameters: { docs: { description: { story: 'Для четырёх и более значений отображается счётчик. Кнопка очистки сбрасывает весь выбор.' } } },
	args: { modelValue: ['design', 'development', 'analytics', 'operations'] },
};

export const FormValidation = {
	parameters: { docs: { description: { story: 'Пустой массив блокирует отправку. После выбора Submit показывает значения поля из FormData, Reset восстанавливает исходный массив.' } } },
	args: { modelValue: [], required: true },
	render: args => ({
		components: { FMultiSelect },
		setup: () => ({ args, values: ref([...args.modelValue]), submitted: ref(null), submit: form => new FormData(form).getAll(args.name) }),
		template: `<form @submit.prevent="submitted = submit($event.target)" @reset="submitted = null">
			<FMultiSelect v-bind="args" v-model="values" aria-label="Departments" />
			<button type="submit">Submit</button> <button type="reset">Reset</button>
			<pre>{{ submitted }}</pre>
		</form>`,
	}),
};
