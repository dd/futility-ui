import { useId } from 'vue';
import FSelectOptions from './FSelectOptions.vue';

const rowSlotScope = '{ option, selected, active, disabled, group }';

export default {
	title: 'Internal/Select kit/Parts/FSelectOptions',
	component: FSelectOptions,
	argTypes: {
		density: { options: ['default', 'compact'], control: 'select' },
		select: {
			description: 'On click of an enabled row, emits the option and its index among all options.',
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
			description: 'Asks to reset the highlight to -1 when the pointer interacts with a row or when the index goes out of the bounds of a shortened list.',
			control: false,
			table: { category: 'events', type: { summary: '(index: -1)' } },
		},
		keydown: {
			description: 'Passes a key press in the list to the widget for handling.',
			control: false,
			table: { category: 'events', type: { summary: '(event: KeyboardEvent)' } },
		},
		option: {
			name: '#option',
			description: 'Replaces the row content. Takes precedence over optionComponent.',
			control: false,
			table: { category: 'slots', type: { summary: rowSlotScope } },
		},
		indicator: {
			name: '#indicator',
			description: 'Indicator before the row label. Visible by default when multiple=true.',
			control: false,
			table: { category: 'slots', type: { summary: rowSlotScope } },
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
			description: 'Replaces loadingText below the list while loading. No arguments.',
			control: false,
			table: { category: 'slots', type: { summary: 'vnode' } },
		},
		focus: {
			description: 'Moves keyboard focus to the list. The parent calls the method through the component ref.',
			control: false,
			table: { category: 'expose', type: { summary: '() => void' } },
		},
		scrollToOption: {
			description: 'Scrolls to an option by its index in the flat list.',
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
		emptyText: 'No options',
		loadingText: 'Loading…',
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
		template: '<FSelectOptions :id="id" v-bind="args" aria-label="Department" style="max-width: 20rem" />',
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
