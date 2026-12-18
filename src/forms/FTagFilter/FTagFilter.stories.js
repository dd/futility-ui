import { computed, h, ref } from 'vue';
import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import PreviewData from '@storybook-internals/PreviewData.vue';
import FTagFilter from './index.vue';
import { SIZE_CHOICES } from '../FTagPanel/constants.js';

const choices = [
	{ value: 'draft', label: 'Draft' },
	{ value: 'processing', label: 'Processing' },
	{
		label: 'Needs attention',
		options: [
			{ value: 'blocked', label: 'Blocked' },
			{ value: 'review', label: 'Awaiting review' },
		],
	},
	{ value: 'complete', label: 'Complete' },
];

export default {
	title: 'Forms/Tag Widgets/FTagFilter',
	component: FTagFilter,
	args: { label: 'Order status', optionList: choices, modelValue: ['draft'], exclude: true },
	argTypes: {
		size: { options: SIZE_CHOICES, control: 'select' },
	},
};

function renderFilter(args) {
	return {
		components: { FTagFilter, PreviewData },
		setup() {
			const selected = ref([...args.modelValue]);
			const exclude = ref(args.exclude);
			const query = computed(() => selected.value.length
				? { statuses: selected.value, exclude_statuses: exclude.value }
				: {});
			return { args, selected, exclude, query };
		},
		template: `
			<div class="sbfui-preview-columns">
				<div><FTagFilter v-bind="args" v-model="selected" v-model:exclude="exclude" /></div>
				<div>
					<p class="sbfui-label">API query parameters</p>
					<PreviewData :value="query" />
				</div>
			</div>
		`,
	};
}

export const Basic = {
	render: renderFilter,
	parameters: {
		docs: { description: { story: 'Initially Draft is excluded. Switch the mode to include only the selected statuses, or select Blocked and Awaiting review to filter orders that need attention.' } },
	},
};

export const CustomColors = {
	args: {
		class: 'sbfui-teal-chips',
		optionList: [
			{ value: 'draft', label: 'Draft' },
			{ value: 'dispatched', label: 'Dispatched', color: 'teal' },
			{ label: 'Needs attention', color: 'red', options: [
				{ value: 'blocked', label: 'Blocked' },
				{ value: 'review', label: 'Awaiting review', color: 'yellow' },
			] },
		],
		modelValue: ['draft', 'dispatched', 'blocked', 'review'],
	},
	render: renderFilter,
	parameters: {
		docs: { description: { story: 'Switch between inclusion and exclusion. Draft follows the current mode, while Dispatched, Blocked and Awaiting review retain their custom and named colors.' } },
	},
};

export const CustomTexts = {
	args: {
		modeTexts: {
			modeLabel: 'Exclude categories',
			include: 'Include categories',
			exclude: 'Exclude categories',
			clear: 'Reset selection',
		},
	},
	render: renderFilter,
};

const appearance = makeAppearanceStories(FTagFilter, {
	States: {
		model: 'modelValue',
		columns: [
			{ label: 'Include', props: { exclude: false } },
			{ label: 'Exclude', props: { exclude: true } },
		],
		rows: [
			{ label: 'Default' },
			{ label: 'Error', props: { error: true } },
			{ label: 'Read only', props: { readonly: true } },
			{ label: 'Disabled', props: { disabled: true } },
			{ label: 'Mode disabled', props: { modeDisabled: true } },
		],
		story: { args: { optionList: choices.slice(0, 2), modelValue: ['draft'] } },
	},
	Sizes: {
		model: 'modelValue',
		sizes: SIZE_CHOICES.map(size => ({ size })),
		story: { args: { optionList: choices.slice(0, 2), modelValue: ['draft'] } },
	},
	Scheme: {
		renderCell: ({ props }) => h('div', { class: 'sbfui-tag-panel-scheme' }, [
			h(FTagFilter, { optionList: choices, modelValue: ['draft'], ...props, exclude: false }),
			h(FTagFilter, { optionList: choices, modelValue: ['draft'], ...props, exclude: true }),
		]),
	},
});

export const States = appearance.States;
export const Sizes = appearance.Sizes;
export const Scheme = { ...appearance.Scheme, name: 'Scheme (Light/Dark)' };
