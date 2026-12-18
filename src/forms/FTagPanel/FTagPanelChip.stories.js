import { h } from 'vue';
import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import { CHIP_COLORS, CHIP_SIZES } from '@/FChip/constants.js';
import FTagPanelChip from './FTagPanelChip.vue';

const palette = CHIP_COLORS.map(color => ({ color, label: color[0].toUpperCase() + color.slice(1) }));

export default {
	title: 'Forms/Tag Widgets/FTagPanel/Chip',
	component: FTagPanelChip,
	args: { label: 'Awaiting review' },
	argTypes: { size: { options: CHIP_SIZES, control: 'select' } },
};

export const Basic = {};

const renderChips = (chips, props = {}) => h('div', { class: 'sbfui-tag-input-chips sbfui-teal-chips' },
	chips.map(chip => h(FTagPanelChip, { ...props, ...chip, key: chip.color })),
);

export const Colors = {
	render: args => ({ render: () => renderChips(palette, { ...args, modelValue: true }) }),
};

export const CustomColor = {
	render: args => ({ render: () => renderChips([{ label: 'Dispatched', color: 'teal' }], { ...args, modelValue: true }) }),
};

const appearance = makeAppearanceStories(FTagPanelChip, {
	States: {
		model: 'modelValue',
		rows: [
			{ label: 'Unchecked', initial: () => false },
			{ label: 'Checked', initial: () => true },
			{ label: 'Read only', initial: () => true, props: { readonly: true } },
			{ label: 'Disabled', initial: () => true, props: { disabled: true } },
		],
		story: {
			args: { color: 'yellow' },
			parameters: { controls: { exclude: ['modelValue', 'readonly', 'disabled'] } },
		},
	},
	Sizes: {
		sizes: CHIP_SIZES.map(size => ({ size })),
		story: { args: { modelValue: true } },
	},
	Scheme: {
		renderCell: ({ props }) => renderChips([...palette, { label: 'Teal', color: 'teal' }], { ...props, modelValue: true }),
	},
});

export const States = appearance.States;
export const Sizes = appearance.Sizes;
export const Scheme = { ...appearance.Scheme, name: 'Scheme (Light/Dark)' };
