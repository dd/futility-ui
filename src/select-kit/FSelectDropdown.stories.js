import { computed, nextTick, ref, watch } from 'vue';

import FSelectDropdown from '@/select-kit/FSelectDropdown.vue';
import { defaultIsOptionDisabled } from '@/select-kit/optionList.js';
import { useListboxNavigation } from '@/select-kit/useListboxNavigation.js';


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
		placeholder: {
			description: 'Text shown in the example trigger when nothing is selected.',
			control: 'text',
			table: { category: 'Story settings' },
		},
		// Vue docgen does not extract defineModel; this story controls opening locally.
		open: {
			description: 'Whether the panel is open. Without v-model:open the component keeps this state itself.',
			control: false,
			table: { category: 'props', type: { summary: 'boolean' }, defaultValue: { summary: 'false' } },
		},
		'update:open': {
			description: 'Emits the new panel state on opening or closing. Used by v-model:open.',
			control: false,
			table: { category: 'events', type: { summary: '(open: boolean)' } },
		},
		select: {
			description: 'Emits the option chosen by click and its index among all options.',
			control: false,
			table: { category: 'events', type: { summary: '(option, index)' } },
		},
		pointerInteraction: {
			name: 'pointer-interaction',
			description: 'Emits the original pointerdown or pointermove event on a row.',
			control: false,
			table: { category: 'events', type: { summary: '(event: PointerEvent)' } },
		},
		'update:highlightedIndex': {
			description: 'Emits -1 to reset the highlight when the pointer interacts with a row or the index goes out of the list bounds.',
			control: false,
			table: { category: 'events', type: { summary: '(index: -1)' } },
		},
		keydown: {
			description: 'Emits the original key press event in the list.',
			control: false,
			table: { category: 'events', type: { summary: '(event: KeyboardEvent)' } },
		},
		trigger: {
			name: '#trigger',
			description: 'Panel trigger, used when triggerRef is not passed. open shows the state, toggle switches the panel. listboxId links the trigger with the list through aria-controls.',
			control: false,
			table: { category: 'slots', type: { summary: '{ open, toggle, triggerAttrs, listboxId, getOptionId }' } },
		},
		'before-options': {
			name: '#before-options',
			description: 'Panel content before the list. open and close open and close the panel.',
			control: false,
			table: { category: 'slots', type: { summary: '{ open, close }' } },
		},
		'after-options': {
			name: '#after-options',
			description: 'Panel content after the list. open and close open and close the panel.',
			control: false,
			table: { category: 'slots', type: { summary: '{ open, close }' } },
		},
		option: {
			name: '#option',
			description: 'Replaces the row content. Takes precedence over optionComponent.',
			control: false,
			table: { category: 'slots', type: { summary: '{ option, selected, active, disabled, group }' } },
		},
		indicator: {
			name: '#indicator',
			description: 'Replaces the indicator before the label. With multiple, selected rows are marked with a check by default.',
			control: false,
			table: { category: 'slots', type: { summary: '{ option, selected, active, disabled, group }' } },
		},
		'group-label': {
			name: '#group-label',
			description: 'Replaces the group heading. index is the position of the group in optionList.',
			control: false,
			table: { category: 'slots', type: { summary: '{ group, index }' } },
		},
		empty: {
			name: '#empty',
			description: 'Replaces emptyText when the list is empty and loading is off. No arguments.',
			control: false,
			table: { category: 'slots', type: { summary: 'vnode' } },
		},
		'slot:loading': {
			name: '#loading',
			description: 'Replaces loadingText while loading. No arguments.',
			control: false,
			table: { category: 'slots', type: { summary: 'vnode' } },
		},
		'expose:listboxId': {
			name: 'listboxId',
			description: 'ID of the inner list, available through the component ref.',
			control: false,
			table: { category: 'expose', type: { summary: 'string' } },
		},
		'expose:getOptionId': {
			name: 'getOptionId',
			description: 'Returns the row ID for an option and its index among all options.',
			control: false,
			table: { category: 'expose', type: { summary: '(option, index) => string' } },
		},
		focusListbox: {
			description: 'Focuses the list after the DOM updates. With an index, scrolls to the option.',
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
