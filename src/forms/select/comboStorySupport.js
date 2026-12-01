import { computed, ref } from 'vue';
import { comboProps } from '@/select-kit/comboProps.js';
import ComboPropsSource from '@/select-kit/comboProps.js?raw';
import { readPropDescriptions } from './storyPropDescriptions.js';
import { SIZE_CHOICES } from '@/select-kit/constants.js';

export const storyDescription = story => ({ docs: { description: { story } } });

const sharedDescriptions = readPropDescriptions(ComboPropsSource);
const controlTypes = new Map([[Boolean, 'boolean'], [Function, 'function']]);
const sharedProps = Object.fromEntries(Object.entries(comboProps).map(([name, prop]) => {
	const type = controlTypes.get(prop.type ?? prop);
	return [name, { ...sharedDescriptions[name], ...(type && { type }) }];
}));

export const comboArgTypes = {
	...sharedProps,
	query: {
		type: 'string',
		table: { category: 'props', type: { summary: 'string' }, defaultValue: { summary: "''" } },
	},
	open: {
		control: 'boolean',
		table: { category: 'props', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
	},
	requestHandler: {
		...sharedProps.requestHandler,
		table: { category: 'props', type: { summary: 'Function' } },
	},
	size: {
		...sharedProps.size,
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
		table: { category: 'events' },
	},
	'update:query': {
		description: 'Передаёт новый текст поиска, включая сброс при закрытии.',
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
	'option-label': {
		name: '#option-label',
		description: 'Заменяет содержимое строки. Поле `value` содержит текущее значение `v-model`.',
		control: false,
		table: { category: 'slots', type: { summary: '{ option, selected, active, disabled, group, value }' } },
	},
	'expose:open': {
		name: 'open()',
		description: 'Открывает панель, если поле доступно.',
		control: false,
		table: { category: 'expose', type: { summary: '() => void' } },
	},
	close: {
		name: 'close()',
		description: 'Закрывает панель и сбрасывает текст поиска.',
		control: false,
		table: { category: 'expose', type: { summary: '() => void' } },
	},
	focus: {
		name: 'focus()',
		description: 'Переводит фокус в поле ввода без открытия панели.',
		control: false,
		table: { category: 'expose', type: { summary: '() => void' } },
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
