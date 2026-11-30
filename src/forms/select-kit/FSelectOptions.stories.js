import { useId } from 'vue';
import FSelectOptions from './FSelectOptions.vue';

const rowSlotScope = '{ option, selected, active, disabled, group }';

export default {
	title: 'Internal/Select kit/Parts/FSelectOptions',
	component: FSelectOptions,
	argTypes: {
		density: { options: ['default', 'compact'], control: 'select' },
		select: {
			description: 'При клике по доступной строке передаёт опцию и её индекс среди всех опций.',
			control: false,
			table: { category: 'events', type: { summary: '(option, index)' } },
		},
		pointerInteraction: {
			name: 'pointer-interaction',
			description: 'Передаёт исходное событие pointerdown или pointermove на строке.',
			control: false,
			table: { category: 'events', type: { summary: '(event: PointerEvent)' } },
		},
		'update:highlightedIndex': {
			description: 'Просит сбросить подсветку до -1 при взаимодействии указателем со строкой или когда индекс выходит за границы укоротившегося списка.',
			control: false,
			table: { category: 'events', type: { summary: '(index: -1)' } },
		},
		keydown: {
			description: 'Передаёт нажатие клавиши в списке виджету для обработки.',
			control: false,
			table: { category: 'events', type: { summary: '(event: KeyboardEvent)' } },
		},
		option: {
			name: '#option',
			description: 'Заменяет содержимое строки. Имеет приоритет над optionComponent.',
			control: false,
			table: { category: 'slots', type: { summary: rowSlotScope } },
		},
		indicator: {
			name: '#indicator',
			description: 'Индикатор перед подписью строки. По умолчанию виден при multiple=true.',
			control: false,
			table: { category: 'slots', type: { summary: rowSlotScope } },
		},
		'group-label': {
			name: '#group-label',
			description: 'Заменяет заголовок группы. index указывает на позицию группы в optionList.',
			control: false,
			table: { category: 'slots', type: { summary: '{ group, index }' } },
		},
		empty: {
			name: '#empty',
			description: 'Заменяет emptyText, когда список пуст и загрузка выключена. Без аргументов.',
			control: false,
			table: { category: 'slots', type: { summary: 'vnode' } },
		},
		'slot:loading': {
			name: '#loading',
			description: 'Заменяет loadingText под списком во время загрузки. Без аргументов.',
			control: false,
			table: { category: 'slots', type: { summary: 'vnode' } },
		},
		focus: {
			description: 'Переводит фокус клавиатуры на список. Родитель вызывает метод через ref компонента.',
			control: false,
			table: { category: 'expose', type: { summary: '() => void' } },
		},
		scrollToOption: {
			description: 'Прокручивает к опции по её индексу в плоском списке.',
			control: false,
			table: { category: 'expose', type: { summary: '(index: number) => void' } },
		},
	},
	args: {
		density: 'default',
		optionList: [
			{ value: 'design', label: 'Design' },
			{ value: 'frontend', label: 'Frontend' },
			{ value: 'backend', label: 'Backend' },
		],
		selectedValues: [],
		highlightedIndex: -1,
		multiple: false,
		loading: false,
		emptyText: 'Нет вариантов',
		loadingText: 'Загрузка…',
	},
	decorators: [() => ({
		template: `
			<div style="display: inline-block; max-width: 100%; box-sizing: border-box; padding: 16px; border-radius: 8px; background: light-dark(var(--fui-color-gray-200), var(--fui-color-gray-950));">
				<div style="width: 20rem; max-width: 100%; border-radius: 6px; background: light-dark(var(--fui-color-white), var(--fui-color-gray-700));">
					<story />
				</div>
			</div>
		`,
	})],
	render: args => ({
		components: { FSelectOptions },
		setup: () => ({ args, id: useId() }),
		template: '<FSelectOptions :id="id" v-bind="args" aria-label="Отдел" style="max-width: 20rem" />',
	}),
};

export const Default = {};
export const SelectionAndFocus = {
	args: {
		optionList: [
			{ value: 'design', label: 'Design' },
			{ value: 'frontend', label: 'Frontend' },
			{ value: 'backend', label: 'Backend', disabled: true },
		],
		selectedValues: ['design'],
		highlightedIndex: 1,
	},
};
export const Grouped = {
	args: {
		optionList: [
			{ value: 'design', label: 'Design' },
			{ label: 'Engineering', options: [
				{ value: 'frontend', label: 'Frontend' },
				{ value: 'backend', label: 'Backend' },
			] },
		],
	},
};
export const Multiple = { args: { multiple: true, selectedValues: ['design', 'frontend'] } };
export const Empty = { args: { optionList: [] } };
export const Loading = { args: { loading: true } };
export const Compact = { args: { density: 'compact' } };
