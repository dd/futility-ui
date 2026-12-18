import { h } from 'vue';
import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import FTagInputChip from './FTagInputChip.vue';
import { CHIP_COLORS, CHIP_SHAPES, CHIP_SIZES } from './constants.js';

const palette = CHIP_COLORS.map(color => ({ color, label: color[0].toUpperCase() + color.slice(1) }));
const CHIP_HEIGHTS = { s: 22, l: 26 };

export default {
	title: 'Forms/Tag Widgets/FTagInput/Chip',
	component: FTagInputChip,
	parameters: { layout: 'centered' },
	args: { label: 'Design' },
	argTypes: {
		size: { options: CHIP_SIZES, control: 'select' },
		shape: { options: CHIP_SHAPES, control: 'select' },
		color: { options: CHIP_COLORS, control: 'select' },
		icon: {
			description: 'Name of a built-in icon. Use the `#icon` slot to replace its markup.',
		},
		remove: {
			action: 'remove',
			control: false,
			description: 'Requests tag removal when activated with a mouse or keyboard.',
			table: { category: 'events' },
		},
	},
};

const renderChips = chips => args => ({
	components: { FTagInputChip },
	setup: () => ({ args, chips }),
	template: `
		<div class="sbfui-tag-input-chips">
			<FTagInputChip v-for="chip in chips" :key="chip.label" v-bind="{ ...args, ...chip }" />
		</div>
	`,
});

export const Content = {
	render: renderChips([
		{ label: 'Design' },
		{ label: 'Research', icon: 'search_outline' },
		{ label: 'Reference', icon: 'bookmark_outline', iconOnly: true },
		{ label: '3' },
	]),
	parameters: {
		docs: { description: { story: 'Compare a text label, a label with an icon, an icon on its own, and a number.' } },
	},
};

export const Avatars = {
	render: renderChips([
		{ label: 'Anna', avatar: 'https://cdn.jsdelivr.net/gh/alohe/avatars/png/3d_1.png' },
		{ label: 'Michael', avatar: 'https://cdn.jsdelivr.net/gh/alohe/avatars/png/3d_2.png' },
		{ label: 'Lana', avatar: 'https://cdn.jsdelivr.net/gh/alohe/avatars/png/3d_3.png', iconOnly: true },
	]),
};

export const Shapes = {
	render: renderChips([
		{ label: 'Default', shape: 'default' },
		{ label: 'Pill', shape: 'pill' },
		{ label: 'Compact', shape: 'compact' },
		{ label: 'A', shape: 'auto' },
	]),
};

const appearance = makeAppearanceStories(FTagInputChip, {
	Sizes: {
		sizes: CHIP_SIZES.map(size => ({ size, height: CHIP_HEIGHTS[size] + 'px' })),
		story: {
			args: { label: 'Reference', icon: 'bookmark_outline' },
			parameters: {
				controls: { exclude: ['size'] },
				docs: { description: { story: 'The single-line chip height is shown on the left.' } },
			},
		},
	},
	States: {
		rows: [
			{ label: 'Read only', props: { removable: false } },
			{ label: 'Removable', props: { removable: true } },
			{ label: 'Active', props: { removable: true, active: true } },
			{ label: 'Disabled', props: { removable: true, disabled: true } },
		],
		story: {
			args: { color: 'blue' },
			parameters: {
				controls: { exclude: ['active', 'disabled', 'removable'] },
				docs: { description: { story: 'These chips are shown on their own. Press <kbd>Tab</kbd> to see the remove button focus outline. In FTagInput, keyboard removal starts from the input.' } },
			},
		},
	},
	Scheme: {
		renderCell: ({ props }) => h('div', { class: 'sbfui-tag-input-chips' },
			palette.map(chip => h(FTagInputChip, { ...props, ...chip, key: chip.color })),
		),
	},
});

export const Sizes = appearance.Sizes;
export const States = appearance.States;

export const Colors = {
	render: renderChips(palette),
};

export const CustomColor = {
	render: args => ({
		render: () => h('div', { class: 'sbfui-teal-chips' },
			h(FTagInputChip, { ...args, color: 'teal', label: 'Dispatched' }),
		),
	}),
};

export const Scheme = {
	...appearance.Scheme,
	name: 'Scheme (Light/Dark)',
};

export const Playground = {
	args: { label: 'Reference', icon: 'bookmark_outline', color: 'indigo', removable: true },
	parameters: {
		docs: { description: { story: 'Adjust the props of a single chip. Activating the remove button emits `remove` in **Actions**.' } },
	},
};
