import FSelectOption from './FSelectOption.vue';

const slotScope = '{ option, selected, active, disabled, group }';

export default {
	title: 'Internal/Select kit/Parts/FSelectOption',
	component: FSelectOption,
	argTypes: {
		select: {
			description: 'On click, emits the option and its index in the flat list.',
			control: false,
			table: { category: 'events', type: { summary: '(option, index)' } },
		},
		pointerInteraction: {
			name: 'pointer-interaction',
			description: 'Emits the original pointerdown or pointermove event on a row.',
			control: false,
			table: { category: 'events', type: { summary: '(event: PointerEvent)' } },
		},
		'slot:option': {
			name: '#option',
			description: 'Replaces the row content. Takes precedence over optionComponent.',
			control: false,
			table: { category: 'slots', type: { summary: slotScope } },
		},
		indicator: {
			name: '#indicator',
			description: 'Indicator before the label. Shown by default when multiple=true.',
			control: false,
			table: { category: 'slots', type: { summary: slotScope } },
		},
	},
	args: {
		option: { value: 'design', label: 'Design' },
		index: 0, selected: false, active: false, disabled: false, multiple: false,
	},
	decorators: [() => ({
		template: `
			<div style="display: inline-block; max-width: 100%; box-sizing: border-box; padding: 16px; border-radius: 8px; background: light-dark(var(--fui-color-gray-200), var(--fui-color-gray-950));">
				<div role="listbox" aria-label="Department" style="width: 16rem; max-width: 100%; border-radius: 6px; background: light-dark(var(--fui-color-white), var(--fui-color-gray-700));">
					<story />
				</div>
			</div>
		`,
	})],
};

export const Default = {};
export const SelectedAndActive = { args: { selected: true, active: true, multiple: true } };
export const Disabled = { args: { disabled: true } };
