import { computed, ref } from 'vue';

import { makeRenderer } from '@/sb.stuff.js';
import { makeComboAppearanceStories, storyDescription } from '../select/comboStorySupport.js';
import { createLocalHandlers } from '../select/requestHandlers/index.js';
import FInputAutocomplete from './index.vue';
import Readme from './README.md?raw';
import { SIZE_CHOICES } from './constants.js';

const cities = ['Amsterdam', 'Belgrade', 'Berlin', 'Copenhagen', 'Dublin', 'Lisbon', 'Paris', 'Rome', 'Vienna', 'Warsaw']
	.map((label, value) => ({ label, value }));
const local = createLocalHandlers({ options: cities }).requestHandler;

export default {
	title: 'Forms/FInputAutocomplete',
	component: FInputAutocomplete,
	tags: ['autodocs'],
	parameters: {
		layout: 'centered',
		docs: { description: { component: Readme.replace(/^# .+\n/, '') } },
	},
	render: makeRenderer(['modelValue']),
	args: {
		modelValue: '',
		requestHandler: local,
		placeholder: 'Enter a city',
		style: 'width: 300px',
		dropdownClass: 'sbfui-select-panel',
	},
	argTypes: {
		modelValue: { control: 'text', description: 'Текст в поле. Обновляется при вводе и выборе подсказки.' },
		requestHandler: { control: false, description: 'Получает текст, номер страницы и сигнал отмены. Возвращает подсказки.' },
		getSuggestionText: { control: false, description: 'Формирует строку для подстановки. По умолчанию используется подпись подсказки.' },
		size: { options: SIZE_CHOICES, control: 'select', description: 'Размер поля.' },
		readonly: { control: 'boolean', description: 'Показывает текст в режиме чтения.' },
		clearable: { control: 'boolean', description: 'Показывает кнопку очистки заполненного поля.' },
		name: { description: 'Имя текстового поля при отправке формы.' },
		form: { description: 'ID HTML-формы, с которой связано поле.' },
		'update:modelValue': { action: 'update:modelValue', control: false, table: { category: 'events' } },
		select: {
			action: 'select',
			description: 'Передаёт выбранную подсказку.',
			control: false,
			table: { category: 'events' },
		},
	},
};

export const Default = {
	parameters: storyDescription('Введите любой город. Можно выбрать подсказку или оставить свой текст, например Tbilisi.'),
};

export const RequestOptions = {
	parameters: storyDescription('Подсказки приходят с задержкой. Введите новый запрос, чтобы отменить предыдущий, или нажмите Load more для следующей страницы.'),
	args: {
		async requestHandler(text, page, { signal }) {
			await new Promise(resolve => setTimeout(resolve, 550));
			signal.throwIfAborted();
			const { options } = await local(text);
			const pageSize = 3;
			return { options: options.slice((page - 1) * pageSize, page * pageSize), hasNext: page * pageSize < options.length };
		},
	},
};

export const CustomOptions = {
	parameters: storyDescription('Строка списка показывает город и его ID. После выбора поле получает только название города.'),
	render: args => ({
		components: { FInputAutocomplete },
		setup: () => ({ args, text: ref(args.modelValue) }),
		template: `
			<FInputAutocomplete v-bind="args" v-model="text">
				<template #option-label="{ option }">{{ option.label }} · #{{ option.value }}</template>
			</FInputAutocomplete>
		`,
	}),
};

export const ChangeRequestHandler = {
	parameters: storyDescription('Переключите фильтр и введите lin. Режим Contains находит Berlin, а Starts with ищет только по началу названия.'),
	render: args => ({
		components: { FInputAutocomplete },
		setup() {
			const startsWith = ref(false);
			const prefix = createLocalHandlers({
				options: cities,
				filterOption: (option, query) => option.label.toLowerCase().startsWith(query.toLowerCase()),
			}).requestHandler;
			return { args, text: ref(args.modelValue), startsWith, handler: computed(() => startsWith.value ? prefix : local) };
		},
		template: `
			<div>
				<label style="display: block; margin-bottom: 12px"><input v-model="startsWith" type="checkbox"> Starts with</label>
				<FInputAutocomplete v-bind="args" v-model="text" :request-handler="handler" />
			</div>
		`,
	}),
};

const appearance = makeComboAppearanceStories(FInputAutocomplete, () => '', () => 'Berlin');
export const States = appearance.States;
export const Sizes = appearance.Sizes;
export const Scheme = appearance.Scheme;

export const FormSubmission = {
	parameters: storyDescription('Введите собственный текст и отправьте форму. В FormData приходит строка из поля. Reset восстанавливает исходный текст.'),
	render: args => ({
		components: { FInputAutocomplete },
		setup: () => ({
			args,
			text: ref(''),
			submitted: ref(null),
			formValue: form => new FormData(form).get('city'),
		}),
		template: `
			<form @submit.prevent="submitted = formValue($event.target)" @reset="submitted = null">
				<FInputAutocomplete v-bind="args" v-model="text" name="city" required aria-label="City" />
				<button type="submit">Submit</button> <button type="reset">Reset</button>
				<pre>{{ submitted }}</pre>
			</form>
		`,
	}),
};
