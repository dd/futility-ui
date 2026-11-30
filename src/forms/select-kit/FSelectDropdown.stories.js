import { computed, nextTick, ref, watch } from 'vue';

import FSelectDropdown from '@/forms/select-kit/FSelectDropdown.vue';
import { defaultIsOptionDisabled } from '@/forms/select-kit/optionList.js';
import { useListboxNavigation } from '@/forms/select-kit/useListboxNavigation.js';


const OPTIONS = [
	{ value: 'design', label: 'Design' },
	{ value: 'development', label: 'Development' },
	{ value: 'analytics', label: 'Analytics' },
	{ value: 'support', label: 'Support', disabled: true },
	{ value: 'marketing', label: 'Marketing' },
	{ value: 'operations', label: 'Operations' },
];

const LONG_LABEL_OPTIONS = [
	...OPTIONS,
	{
		value: 'customer-success',
		label: 'Customer success and long-term account relationship management',
	},
];

const makeSelectStory = ({ multiple }) => (args) => ({
	name: multiple ? 'FSelectDropdownMultipleStory' : 'FSelectDropdownSingleStory',
	components: { FSelectDropdown },
	setup() {
		const dropdownRef = ref(null);
		const triggerRef = ref(null);
		const open = ref(false);
		const keyboardActive = ref(false);
		const selectedValues = ref(multiple ? [ 'design', 'development' ] : [ 'design' ]);
		const isOptionDisabled = (option) => (args.isOptionDisabled ?? defaultIsOptionDisabled)(option);

		const {
			highlightedIndex,
			highlightedOption,
			highlight,
			handleKeydown,
			move,
			reset,
			typeahead,
		} = useListboxNavigation(
			computed(() => args.optionList),
			{ isOptionDisabled },
		);

		const selectedLabels = computed(() =>
			args.optionList
				.filter((option) => selectedValues.value.includes(option.value))
				.map((option) => option.label)
		);

		const triggerLabel = computed(() => {
			if (!selectedLabels.value.length) return args.placeholder;
			if (!multiple || selectedLabels.value.length === 1) return selectedLabels.value[0];
			return `Selected: ${selectedLabels.value.length}`;
		});

		const close = ({ restoreFocus = true } = {}) => {
			open.value = false;
			keyboardActive.value = false;
			reset();
			if (restoreFocus) nextTick(() => triggerRef.value?.focus());
		};

		const selectOption = (option) => {
			if (multiple) {
				selectedValues.value = selectedValues.value.includes(option.value)
					? selectedValues.value.filter((value) => value !== option.value)
					: [ ...selectedValues.value, option.value ];
			} else {
				selectedValues.value = [ option.value ];
				close();
			}
		};

		const openFromKeyboard = (direction) => {
			keyboardActive.value = true;
			open.value = true;
			move(direction);
			nextTick(() => dropdownRef.value?.focusListbox());
		};

		const onTriggerPointerDown = () => {
			keyboardActive.value = false;
			reset();
		};

		const onOptionPointerInteraction = () => {
			keyboardActive.value = false;
			reset();
		};

		const onTriggerKeydown = (event) => {
			if (event.key === 'Enter' || event.key === ' ') {
				event.preventDefault();
				keyboardActive.value = true;
				open.value = true;
				reset();
			} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
				event.preventDefault();
				openFromKeyboard(event.key === 'ArrowDown' ? 1 : -1);
			} else if (
				event.key.length === 1
				&& event.key !== ' '
				&& !event.ctrlKey
				&& !event.metaKey
				&& !event.altKey
			) {
				keyboardActive.value = true;
				open.value = true;
				typeahead(event.key);
				nextTick(() => dropdownRef.value?.focusListbox());
			}
		};

		const onListboxKeydown = (event) => {
			if (event.key === 'Tab') {
				close({ restoreFocus: false });
				triggerRef.value?.focus();
				return;
			}

			keyboardActive.value = true;
			handleKeydown(event, {
				onSelect: selectOption,
				onEscape: close,
			});
		};

		watch(open, (value) => {
			if (value) return;
			keyboardActive.value = false;
			reset();
		});

		return {
			args,
			close,
			dropdownRef,
			highlight,
			highlightedIndex,
			highlightedOption,
			isOptionDisabled,
			keyboardActive,
			onListboxKeydown,
			onOptionPointerInteraction,
			onTriggerKeydown,
			onTriggerPointerDown,
			open,
			selectOption,
			selectedValues,
			triggerLabel,
			triggerRef,
		};
	},
	template: `
		<FSelectDropdown
			ref="dropdownRef"
			v-model:open="open"
			:listbox-label="args.listboxLabel"
			:listbox-labelled-by="args.listboxLabelledBy"
			:option-list="args.optionList"
			:density="args.density"
			:selected-values="selectedValues"
			:multiple="${multiple}"
			:highlighted-index="highlightedIndex"
			:is-option-disabled="isOptionDisabled"
			:empty-text="args.emptyText"
			:loading-text="args.loadingText"
			:loading="args.loading"
			@select="selectOption"
			@pointer-interaction="onOptionPointerInteraction"
			@update:highlighted-index="highlight"
			@keydown="onListboxKeydown"
		>
			<template #trigger="{ listboxId }">
					<div
					class="fui-select fui-select-size-m"
					:class="{
						'is-open': open,
						'is-keyboard-active': keyboardActive,
					}"
					style="width: 300px;"
				>
					<button
						ref="triggerRef"
						type="button"
						class="fui-select-select"
						:aria-expanded="String(open)"
						:aria-controls="listboxId"
						aria-haspopup="listbox"
						@pointerdown="onTriggerPointerDown"
						@keydown="onTriggerKeydown"
					>{{ triggerLabel }}</button>
				</div>
			</template>
		</FSelectDropdown>
	`,
});


export default {
	title: 'Internal/Select kit/Parts/FSelectDropdown',
	component: FSelectDropdown,
	argTypes: {
		density: { options: [ 'default', 'compact' ], control: 'select' },
		// Vue docgen does not extract defineModel; this story controls opening locally.
		open: {
			description: 'Открыта ли панель. Без v-model:open компонент сам хранит это состояние.',
			control: false,
			table: { category: 'props', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
		},
		'update:open': {
			description: 'Передаёт новое состояние панели при открытии или закрытии. Используется в v-model:open.',
			control: false,
			table: { category: 'events', type: { summary: '(open: boolean)' } },
		},
		select: {
			description: 'Передаёт выбранную кликом опцию и её индекс среди всех опций.',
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
			description: 'Передаёт -1 для сброса подсветки при взаимодействии указателем со строкой или выходе индекса за границы списка.',
			control: false,
			table: { category: 'events', type: { summary: '(index: -1)' } },
		},
		keydown: {
			description: 'Передаёт исходное событие нажатия клавиши в списке.',
			control: false,
			table: { category: 'events', type: { summary: '(event: KeyboardEvent)' } },
		},
		trigger: {
			name: '#trigger',
			description: 'Триггер панели, если не передан triggerRef. open показывает состояние, toggle переключает панель. listboxId связывает триггер со списком через aria-controls.',
			control: false,
			table: { category: 'slots', type: { summary: '{ open, toggle, triggerAttrs, listboxId, getOptionId }' } },
		},
		'before-options': {
			name: '#before-options',
			description: 'Содержимое панели перед списком. open и close открывают и закрывают панель.',
			control: false,
			table: { category: 'slots', type: { summary: '{ open, close }' } },
		},
		'after-options': {
			name: '#after-options',
			description: 'Содержимое панели после списка. open и close открывают и закрывают панель.',
			control: false,
			table: { category: 'slots', type: { summary: '{ open, close }' } },
		},
		option: {
			name: '#option',
			description: 'Заменяет содержимое строки. Имеет приоритет над optionComponent.',
			control: false,
			table: { category: 'slots', type: { summary: '{ option, selected, active, disabled, group }' } },
		},
		indicator: {
			name: '#indicator',
			description: 'Заменяет индикатор перед подписью. При multiple выбранные строки по умолчанию отмечены галочкой.',
			control: false,
			table: { category: 'slots', type: { summary: '{ option, selected, active, disabled, group }' } },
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
			description: 'Заменяет loadingText во время загрузки. Без аргументов.',
			control: false,
			table: { category: 'slots', type: { summary: 'vnode' } },
		},
		'expose:listboxId': {
			name: 'listboxId',
			description: 'ID внутреннего списка, доступный через ref компонента.',
			control: false,
			table: { category: 'expose', type: { summary: 'string' } },
		},
		'expose:getOptionId': {
			name: 'getOptionId',
			description: 'Возвращает ID строки по опции и её индексу среди всех опций.',
			control: false,
			table: { category: 'expose', type: { summary: '(option, index) => string' } },
		},
		focusListbox: {
			description: 'После обновления DOM фокусирует список. По индексу прокручивает к опции.',
			control: false,
			table: { category: 'expose', type: { summary: '(scrollToIndex?: number) => Promise<void>' } },
		},
	},
	parameters: {
		layout: 'centered',
		docs: {
			description: {
				component: 'Private popup and option-list primitives shared by select-like widgets.',
			},
		},
	},
	args: {
		density: 'default',
		listboxLabel: 'Department',
		optionList: OPTIONS,
		placeholder: 'Select an option',
		emptyText: 'No options',
		loadingText: 'Loading…',
		loading: false,
	},
};


export const Multiple = {
	render: makeSelectStory({ multiple: true }),
};

export const Single = {
	render: makeSelectStory({ multiple: false }),
};

export const Empty = {
	render: makeSelectStory({ multiple: true }),
	args: {
		optionList: [],
	},
};

export const Loading = {
	render: makeSelectStory({ multiple: true }),
	args: {
		optionList: [],
		loading: true,
	},
};

export const LongLabels = {
	render: makeSelectStory({ multiple: true }),
	args: {
		optionList: LONG_LABEL_OPTIONS,
	},
};

export const Compact = {
	render: makeSelectStory({ multiple: false }),
	args: { density: 'compact' },
};
