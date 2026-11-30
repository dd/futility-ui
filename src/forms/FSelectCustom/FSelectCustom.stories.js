import { markRaw, ref } from 'vue';

import { makeRenderer } from '@/sb.stuff.js';
import Readme from './README.md?raw';
import FSelectCustom from './index.vue';
import { SIZE_CHOICES } from '../select-kit/constants.js';


const OPTIONS = [
	{ value: 'design', label: 'Design' },
	{ value: 'development', label: 'Development' },
	{ value: 'delivery', label: 'Delivery' },
	{ value: 'support', label: 'Support', disabled: true },
	{ value: 'marketing', label: 'Marketing' },
	{ value: 'management', label: 'Management' },
];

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


export default {
	title: 'Forms/FSelectCustom',
	component: FSelectCustom,
	tags: [ 'autodocs' ],
	parameters: {
		layout: 'centered',
		docs: {
			description: { component: Readme.replace(/^# .+\n?/m, '') },
		},
	},
	argTypes: {
		modelValue: {
			control: 'text',
			description: 'Выбранное значение.',
		},
		open: {
			control: 'boolean',
			description: 'Состояние списка.',
		},
		optionList: {
			description: 'Опции или группы `{ key?, label, options }`.',
		},
		nativeOnMobile: { control: 'boolean' },
		density: {
			options: [ 'default', 'compact' ],
			control: 'select',
		},
		optionComponent: {
			control: false,
			table: { type: { summary: 'Component' } },
		},
		size: {
			options: SIZE_CHOICES,
			control: 'select',
		},
		disabled: { control: 'boolean' },
		required: { control: 'boolean' },
		error: { control: 'boolean' },
		'update:modelValue': {
			action: 'update:modelValue',
			control: false,
			table: { category: 'events' },
		},
		'update:open': {
			action: 'update:open',
			control: false,
			table: { category: 'events' },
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
		style: 'width: 320px;',
	},
};


export const Default = {};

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

/** Опции с общими префиксами: наберите «d», «de», «del» при открытом списке. */
export const TypeAhead = {
	args: {
		modelValue: null,
	},
};

export const Error = {
	args: {
		error: true,
	},
};

export const Disabled = {
	args: {
		disabled: true,
	},
};

/** Свой рендер опции. Нативный режим выключен: системный список не умеет рисовать аватарки. */
export const CustomOption = {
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
