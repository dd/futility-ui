import { computed, markRaw, ref } from 'vue';

import { makeRenderer } from '@/sb.stuff.js';
import FSelectCustom from './index.vue';
import ComponentSource from './index.vue?raw';
import { readPropDescriptions } from '../storyPropDescriptions.js';
import { SIZE_CHOICES } from './constants.js';


const OPTIONS = [
	{ value: 'design', label: 'Design' },
	{ value: 'development', label: 'Development' },
	{ value: 'delivery', label: 'Delivery' },
	{ value: 'support', label: 'Support', disabled: true },
	{ value: 'marketing', label: 'Marketing' },
	{ value: 'management', label: 'Management' },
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
			{ value: 'design', label: 'Design' },
			{ value: 'development', label: 'Development' },
		],
	},
	{
		key: 'business',
		label: 'Business',
		options: [
			{ value: 'support', label: 'Support', disabled: true },
			{ value: 'marketing', label: 'Marketing' },
		],
	},
];

const USERS = [
	{ value: 1, label: 'Анна Смирнова', role: 'Дизайнер' },
	{ value: 2, label: 'Иван Петров', role: 'Разработчик' },
	{ value: 3, label: 'Мария Козлова', role: 'Менеджер' },
];

const UserOption = markRaw({
	name: 'FSelectCustomUserOption',
	props: {
		option: Object,
		selected: Boolean,
		active: Boolean,
		disabled: Boolean,
		group: Object,
	},
	computed: {
		initials() {
			return this.option.label.split(/\s+/).map((part) => part[0]).join('');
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
				<span style="display: block; margin-top: 3px; opacity: .7; font-size: 12px;">{{ option.role }}</span>
			</span>
		</span>
	`,
});


const modelDescriptions = readPropDescriptions(ComponentSource);

export default {
	title: 'Forms/Select/FSelectCustom',
	component: FSelectCustom,
	parameters: { layout: 'centered' },
	argTypes: {
		modelValue: {
			...modelDescriptions.modelValue,
			table: { category: 'props', type: { summary: 'unknown' }, defaultValue: { summary: 'null' } },
		},
		open: {
			...modelDescriptions.open,
			control: 'boolean',
			table: { category: 'props', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
		},
		optionList: {
			table: { type: { summary: 'SelectOptionList' } },
		},
		emptyOptionValue: {
			table: { type: { summary: 'unknown' } },
		},
		density: {
			options: [ 'default', 'compact' ],
			control: 'select',
			table: { type: { summary: "'default' | 'compact'" } },
		},
		isValueEqual: {
			table: { type: { summary: '(a, b) => boolean' } },
		},
		getOptionKey: {
			table: { type: { summary: '(option, index) => unknown' } },
		},
		getGroupKey: {
			table: { type: { summary: '(group, index) => PropertyKey' } },
		},
		optionComponent: {
			control: false,
			table: { type: { summary: 'Component' } },
		},
		serializeValue: {
			table: { type: { summary: '(value) => string' } },
		},
		size: {
			options: SIZE_CHOICES,
			control: 'select',
			table: { type: { summary: "'s' | 'm' | 'xl'" } },
		},
		class: { description: 'CSS-классы внешнего контейнера.', table: { category: 'attributes' } },
		style: { description: 'Стили внешнего контейнера.', table: { category: 'attributes' } },
		'update:modelValue': {
			description: 'Передаёт новое значение при выборе, очистке или сбросе формы.',
			action: 'update:modelValue',
			control: false,
			table: { category: 'events', type: { summary: '(value: unknown)' } },
		},
		'update:open': {
			description: 'Передаёт новое состояние открытия панели.',
			action: 'update:open',
			control: false,
			table: { category: 'events', type: { summary: '(open: boolean)' } },
		},
		value: {
			name: '#value',
			description: 'Заменяет подпись в кнопке. Пока опция неизвестна, `option` равна `null`.',
			control: false,
			table: { category: 'slots', type: { summary: '{ value, option }' } },
		},
		option: {
			name: '#option',
			description: 'Заменяет содержимое строки опции.',
			control: false,
			table: { category: 'slots', type: { summary: '{ option, selected, active, disabled, group }' } },
		},
		'group-label': {
			name: '#group-label',
			description: 'Заменяет заголовок группы.',
			control: false,
			table: { category: 'slots', type: { summary: '{ group, index }' } },
		},
		empty: {
			name: '#empty',
			description: 'Заменяет сообщение пустого списка. Слот без параметров.',
			control: false,
			table: { category: 'slots', type: { summary: 'vnode' } },
		},
		'expose:open': {
			name: 'open()',
			description: 'Открывает панель и переводит фокус в список. Доступен в кастомном режиме.',
			control: false,
			table: { category: 'expose', type: { summary: '() => void' } },
		},
		close: {
			name: 'close()',
			description: 'Закрывает панель. `restoreFocus: true` возвращает фокус на кнопку.',
			control: false,
			table: { category: 'expose', type: { summary: '(options?: { restoreFocus?: boolean }) => void' } },
		},
		focus: {
			name: 'focus()',
			description: 'Фокусирует кнопку или нативное поле.',
			control: false,
			table: { category: 'expose', type: { summary: '() => void' } },
		},
	},
	render: makeRenderer([ 'modelValue', 'open' ]),
	args: {
		modelValue: 'design',
		open: false,
		optionList: OPTIONS,
		placeholder: 'Выберите отдел',
		nativeOnMobile: true,
		size: 'm',
		disabled: false,
		required: false,
		error: false,
		density: 'default',
		name: 'department',
		dropdownClass: 'sbfui-select-panel',
		style: 'width: 320px;',
	},
};


export const Default = {};

export const States = {
	parameters: {
		layout: 'padded',
		controls: { exclude: [ 'modelValue', 'open', 'style', 'disabled', 'error' ] },
		docs: { description: { story: 'Обычное поле и поле с ошибкой, с выбранным значением и без него. Нижние две строки показывают те же варианты для недоступного поля.' } },
	},
	args: { nativeOnMobile: false },
	render: (args) => ({
		components: { FSelectCustom },
		setup() {
			const columns = [
				{ label: 'Default', error: false },
				{ label: 'Error', error: true },
			];
			const selectedValue = OPTIONS[0].value;
			const rows = ref([
				{ label: 'Default', disabled: false, values: [ null, null ] },
				{ label: 'With value', disabled: false, values: [ selectedValue, selectedValue ] },
				{ label: 'Disabled', disabled: true, values: [ null, null ] },
				{ label: 'Disabled + value', disabled: true, values: [ selectedValue, selectedValue ] },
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
							<FSelectCustom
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
		components: { FSelectCustom },
		setup() {
			const rows = ref(SIZE_CHOICES.map(size => ({ size, value: null })));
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
							<FSelectCustom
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
		components: { FSelectCustom },
		setup() {
			const schemes = ref([
				{ name: 'light', value: null },
				{ name: 'dark', value: null },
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
								<FSelectCustom
									v-bind="selectArgs"
									v-model="scheme.value"
									:aria-label="scheme.name + ' scheme'"
									:disabled="false"
									:dropdown-class="[selectArgs.dropdownClass, 'sbfui-select-panel-' + scheme.name]"
								/>
							</td></tr>
							<tr><td>
								<FSelectCustom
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

export const Placeholder = {
	args: {
		modelValue: null,
	},
};

export const Grouped = {
	args: {
		optionList: GROUPED_OPTIONS,
	},
};

export const TypeAhead = {
	parameters: { docs: { description: { story: 'Наберите d, de или del при открытом списке и подтвердите подсвеченную опцию клавишей Enter.' } } },
	args: {
		modelValue: null,
	},
};

export const CustomOption = {
	parameters: { docs: { description: { story: 'В строках показаны аватар и должность. Для этого примера системный список отключён.' } } },
	args: {
		modelValue: 2,
		optionList: USERS,
		optionComponent: UserOption,
		nativeOnMobile: false,
		placeholder: 'Выберите пользователя',
		name: 'user',
	},
};

export const EmptyOption = {
	parameters: { docs: { description: { story: 'Пункт "Без отдела" записывает null. Он доступен и в обязательном поле; placeholder выбранной опцией не считается.' } } },
	args: { modelValue: 'design', required: true, allowEmpty: true, emptyOptionLabel: 'Без отдела' },
};

export const ClearValue = {
	parameters: { docs: { description: { story: 'Кнопка очистки необязательного поля записывает emptyOptionValue. Здесь это строка "none"; поскольку allowEmpty выключен, после очистки показан placeholder.' } } },
	args: { emptyOptionValue: 'none', clearLabel: 'Очистить выбор' },
};

export const ObjectValues = {
	parameters: { docs: { description: { story: 'Значение модели и value опции - разные объекты с одинаковыми данными. По умолчанию сравнение соответствует v-model нативного select во Vue. Для сравнения по ссылке можно передать Object.is.' } } },
	args: {
		modelValue: { id: 1 },
		optionList: [ { value: { id: 1 }, label: 'Design' }, { value: { id: 2 }, label: 'Development' } ],
	},
};

export const FormValidation = {
	parameters: { docs: { description: { story: 'Отправка проверяет required и показывает FormData. Включите allowEmpty, чтобы добавить допустимый пустой пункт, или выключите required, чтобы проверить очистку. Сброс возвращает значение, переданное формой при монтировании.' } } },
	args: { modelValue: null, required: true, nativeOnMobile: false, emptyOptionLabel: 'Без отдела' },
	render: (args) => ({
		components: { FSelectCustom },
		setup() {
			const value = ref(args.modelValue);
			const submitted = ref(null);
			const submit = (event) => { submitted.value = Object.fromEntries(new FormData(event.target)); };
			return { args, value, submitted, submit };
		},
		template: `
			<form @submit.prevent="submit" @reset="submitted = null" style="display: grid; gap: 12px;">
				<FSelectCustom v-bind="args" v-model="value" aria-label="Отдел" />
				<div style="display: flex; gap: 16px;">
					<button type="submit">Отправить</button>
					<button type="reset">Сбросить</button>
				</div>
				<pre>Модель: {{ JSON.stringify(value) }}</pre>
				<pre v-if="submitted">FormData: {{ submitted }}</pre>
			</form>
		`,
	}),
};

export const PendingOption = {
	parameters: { docs: { description: { story: 'В модели уже есть 42. Нажмите "Загрузить опцию", чтобы увидеть подпись Design после появления опции в списке.' } } },
	args: { modelValue: 42, optionList: [{ value: 42, label: 'Design' }], required: true },
	render: (args) => ({
		components: { FSelectCustom },
		setup() {
			return { args, loaded: ref(false) };
		},
		template: `
			<div style="display: grid; gap: 12px;">
				<FSelectCustom v-bind="args" :option-list="loaded ? args.optionList : []" aria-label="Отдел" />
				<button type="button" @click="loaded = !loaded">
					{{ loaded ? 'Сбросить список' : 'Загрузить опцию' }}
				</button>
			</div>
		`,
	}),
};
