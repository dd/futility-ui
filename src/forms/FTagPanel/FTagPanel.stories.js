import { h, ref } from 'vue';
import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import FButton from '@/FButton';
import FButtonText from '@/FButtonText';
import FTagPanel from './index.vue';
import { SIZE_CHOICES } from './constants.js';

const groups = [
	{ value: 'draft', label: 'Draft' },
	{ value: 'in_progress', label: 'In progress', color: 'blue' },
	{
		key: 'issues',
		label: 'Needs attention',
		color: 'red',
		options: [
			{ value: 'blocked', label: 'Blocked' },
			{ value: 'review', label: 'Awaiting review', color: 'yellow' },
		],
	},
	{
		key: 'closed',
		label: 'Closed',
		color: 'green',
		options: [
			{ value: 'done', label: 'Complete' },
			{ value: 'cancelled', label: 'Cancelled', disabled: true },
		],
	},
];

export default {
	title: 'Forms/Tag Widgets/FTagPanel',
	component: FTagPanel,
	args: { label: 'Order statuses' },
	argTypes: { size: { options: SIZE_CHOICES, control: 'select' } },
};

function renderPanel(args) {
	return {
		components: { FTagPanel },
		setup: () => ({ args, selected: ref([...args.modelValue]) }),
		template: `<FTagPanel v-bind="args" v-model="selected" />`,
	};
}

export const Basic = {
	args: { optionList: groups.slice(0, 2), modelValue: ['draft'] },
	render: renderPanel,
};

export const GroupsAndColors = {
	args: { optionList: groups, modelValue: ['blocked', 'review'], maxVisiblePx: null },
	render: renderPanel,
};

export const Collapsed = {
	args: { optionList: groups, modelValue: ['done'] },
	render: renderPanel,
	parameters: {
		docs: { description: { story: 'Expand the panel to find the selected Complete option. Select all also includes the enabled options that are hidden while collapsed.' } },
	},
};

export const CustomTexts = {
	args: {
		optionList: groups,
		modelValue: ['done'],
		maxVisiblePx: 105,
		texts: {
			selectAll: 'Select every status',
			clear: 'Reset selection',
			expand: 'Show all statuses',
			collapse: 'Show fewer statuses',
			hiddenOptions: count => `Hidden statuses: ${count}`,
			hiddenSelected: count => `${count} hidden statuses selected`,
		},
	},
	render: renderPanel,
};

export const CustomControls = {
	args: { optionList: groups.slice(0, 2), modelValue: ['draft'], error: true },
	render: args => ({
		components: { FTagPanel, FButton, FButtonText },
		setup: () => ({ args, selected: ref([...args.modelValue]) }),
		template: `
			<FTagPanel v-bind="args" v-model="selected">
				<template #control="{ clear, actionColor, actionSize }">
					<FButtonText @click="selected = ['draft']">Select draft</FButtonText>
					<FButton class="fui-tag-panel-action" design="transparent" :size="actionSize" :color="actionColor" @click="clear">Clear</FButton>
				</template>
			</FTagPanel>
		`,
	}),
};

const appearance = makeAppearanceStories(FTagPanel, {
	States: {
		model: 'modelValue',
		rows: [
			{ label: 'Default' },
			{ label: 'Error', props: { error: true } },
			{ label: 'Read only', props: { readonly: true } },
			{ label: 'Disabled', props: { disabled: true } },
		],
		story: { args: { optionList: groups.slice(0, 2), modelValue: ['draft'] } },
	},
	Sizes: {
		model: 'modelValue',
		sizes: SIZE_CHOICES.map(size => ({ size })),
		story: {
			args: { optionList: groups.slice(0, 2), modelValue: ['draft'] },
			parameters: { docs: { description: { story: 'Compare the control buttons, tag sizes and spacing at each panel size.' } } },
		},
	},
	Scheme: {
		renderCell: ({ props }) => h('div', { class: 'sbfui-tag-panel-scheme' }, [
			h(FTagPanel, { optionList: groups, modelValue: ['review'], ...props }),
			h(FTagPanel, { optionList: groups.slice(0, 2), modelValue: [], ...props, error: true }),
		]),
	},
});

export const States = appearance.States;
export const Sizes = appearance.Sizes;
export const Scheme = { ...appearance.Scheme, name: 'Scheme (Light/Dark)' };
