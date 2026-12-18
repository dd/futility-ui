import { h } from 'vue';
import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import FChip from './FChip.vue';
import { CHIP_COLORS, CHIP_SHAPES, CHIP_SIZES } from './constants.js';

const palette = CHIP_COLORS.map(color => ({ color, label: color }));

export default {
	title: 'Forms/Tag Widgets/FChip',
	component: FChip,
	args: { label: 'Awaiting review', color: 'yellow' },
	argTypes: {
		size: { options: CHIP_SIZES, control: 'select' },
		shape: { options: CHIP_SHAPES, control: 'select' },
		color: { options: CHIP_COLORS, control: 'select' },
	},
};

export const Basic = {};

const appearance = makeAppearanceStories(FChip, {
	States: {
		rows: [
			{ label: 'Filled' },
			{ label: 'Plain', props: { filled: false } },
			{ label: 'Disabled', props: { disabled: true } },
		],
	},
	Sizes: {
		sizes: CHIP_SIZES.map(size => ({ size })),
	},
	Scheme: {
		renderCell: ({ props }) => h('div', { class: 'sbfui-tag-input-chips' },
			palette.map(chip => h(FChip, { ...props, ...chip, key: chip.color })),
		),
	},
});

export const States = appearance.States;
export const Sizes = appearance.Sizes;
export const Scheme = { ...appearance.Scheme, name: 'Scheme (Light/Dark)' };
