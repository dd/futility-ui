import { h, ref, watch } from 'vue';
import { useArgs } from 'storybook/preview-api';
import { action as storyAction } from 'storybook/actions';
import { makeRenderer, makeUpdateArg } from '@/sb.stuff.js';
import { makeAppearanceStories } from '@storybook-internals/makeAppearanceStories.js';
import FButton from '@/FButton';
import FIcon from '@/FIcon';
import FSwitch from '@/forms/FSwitch';
import FDataToolbar from './index.vue';

const actionOptions = [
	{ value: 'export', label: 'Export selected' },
	{ value: 'archive', label: 'Archive selected' },
];

const defaultArgs = {
	showFilters: true,
	filterCount: 20,
	showRefresh: true,
	showSave: true,
	showSearch: true,
	search: '',
	action: null,
	filtersOpen: false,
	actionOptions,
	selectedCount: 15,
	totalCount: 199,
};

export default {
	title: 'Data/Lists & Tables/FDataToolbar',
	component: FDataToolbar,
	args: defaultArgs,
	argTypes: {
		size: { control: 'select', options: ['s', 'm', 'xl'] },
		search: { control: 'text' },
		action: { control: 'object' },
		filtersOpen: { control: 'boolean' },
		actionBusy: { control: 'boolean' },
	},
	parameters: { layout: 'padded' },
};

function renderToolbar(args, _context, externalFilters = false) {
	const [, updateArgs] = useArgs();
	const [, , updateSearch] = makeUpdateArg('search', updateArgs);
	const [, , updateAction] = makeUpdateArg('action', updateArgs);

	return {
		components: { FDataToolbar, FSwitch },
		setup() {
			const search = ref(args.search ?? '');
			const selectedAction = ref(args.action ?? null);
			const filtersOpen = ref(args.filtersOpen ?? false);
			const pinned = ref(false);
			watch(() => args.search, value => { search.value = value; });
			watch(() => args.action, value => { selectedAction.value = value; });
			watch(() => args.filtersOpen, value => { filtersOpen.value = value; });

			function changeSearch(value) {
				search.value = value;
				updateSearch(value);
			}

			function changeAction(value) {
				selectedAction.value = value;
				updateAction(value);
			}

			function toggleFilters() {
				filtersOpen.value = !filtersOpen.value;
				storyAction('toggleFilters')();
				updateArgs({ filtersOpen: filtersOpen.value });
			}

			return {
				args, search, selectedAction, filtersOpen, pinned, changeSearch, changeAction, toggleFilters,
				log: (name, ...values) => storyAction(name)(...values),
			};
		},
		template: `
			<FDataToolbar
				v-bind="args"
				:search="search"
				:action="selectedAction"
				:filters-open="filtersOpen"
				@update:search="changeSearch"
				@update:action="changeAction"
				@toggle-filters="toggleFilters"
				@refresh="log('refresh')"
				@save="log('save')"
				@execute="log('execute', $event)"
			>
				${externalFilters ? '' : `
				<template #menu="{ close }">
					<button class="fui-dropdown-menu_item" @click="log('Export history'); close()">Export history</button>
					<button class="fui-dropdown-menu_item" @click="log('Download report'); close()">Download report</button>
					<hr />
					<label style="display:flex;align-items:center;gap:0.5rem;padding:0.5rem 0.75rem">
						<FSwitch v-model="pinned" @update:model-value="log('pinTableHeader', $event)" /> Pin table header
					</label>
				</template>
				`}
			</FDataToolbar>
			${externalFilters ? `
				<div v-if="filtersOpen" class="sbfui-data-toolbar-external-filters">
					External filter area with custom content
				</div>
			` : ''}
		`,
	};
}

export const Default = {
	render: renderToolbar,
	parameters: {
		docs: { description: { story: 'Toggle filters, choose an action, search, refresh, save or open the menu. See the Controls and Actions panels for model values and events.' } },
	},
};

export const ExternalFilters = {
	args: {
		showFilters: true, filterCount: 2, filtersOpen: true,
		showRefresh: false, showSave: false, showSearch: false,
		actionOptions: undefined, selectedCount: undefined, totalCount: undefined,
	},
	render: (args, context) => renderToolbar(args, context, true),
	parameters: {
		docs: { description: { story: 'The page owns and renders this external filter area. The toolbar only toggles its visibility and displays the supplied filter count.' } },
	},
};

export const WithoutPrimaryControls = {
	args: { showFilters: false, showRefresh: false, showSave: false },
	render: renderToolbar,
	parameters: {
		docs: { description: { story: 'Bulk actions, selection information and search without primary control buttons.' } },
	},
};

export const CustomControls = {
	args: { showSave: false, actionOptions: undefined, selectedCount: undefined, totalCount: undefined },
	render: (args, context) => ({
		...makeRenderer(['search'])(args, context),
		components: { FDataToolbar, FButton, FIcon },
		template: `
			<FDataToolbar v-bind="args">
				<template #controls="{ size }">
					<FButton :size="size" icon="square" color="gray-200" aria-label="Download">
						<FIcon name="arrow_down_to_bracket" />
					</FButton>
				</template>
				<template #actions="{ size }">
					<FButton :size="size" color="primary">Create order</FButton>
				</template>
			</FDataToolbar>
		`,
	}),
};

export const Narrow = {
	render: renderToolbar,
	decorators: [story => ({
		components: { story },
		template: '<div style="width:min(100%,360px)"><story /></div>',
	})],
};

export const LocalizedTexts = {
	args: {
		texts: {
			toolbar: 'Управление списком',
			filters: count => `Фильтры (${count})`,
			refresh: 'Обновить',
			save: 'Сохранить',
			search: 'Поиск',
			menu: 'Дополнительно',
			action: 'Действие',
			execute: 'Выполнить',
			selected: (count, total) => `Выбрано ${count} из ${total}`,
		},
	},
	render: renderToolbar,
};

function renderAppearance({ props, teleportTo }) {
	return h(FDataToolbar, { ...props, teleportTo }, {
		menu: ({ close }) => h('button', { type: 'button', class: 'fui-dropdown-menu_item', onClick: close }, 'Export history'),
	});
}

const appearance = makeAppearanceStories(FDataToolbar, {
	States: {
		renderCell: renderAppearance,
		rows: [
			{ label: 'Default' },
			{ label: 'Filters open', props: { filtersOpen: true } },
			{ label: 'Refreshing', props: { refreshing: true } },
			{ label: 'Saving', props: { saving: true } },
			{ label: 'Executing action', props: { action: 'export', actionBusy: true } },
			{ label: 'No selection', props: { selectedCount: 0 } },
			{ label: 'All selected', props: { allSelected: true } },
			{ label: 'Disabled', props: { disabled: true } },
		],
		story: { args: { ...defaultArgs, filterCount: 2 } },
	},
	Sizes: {
		renderCell: renderAppearance,
		sizes: ['s', 'm', 'xl'].map(size => ({ size })),
		story: { args: defaultArgs },
	},
	Scheme: {
		teleport: true,
		renderCell: renderAppearance,
		story: { args: defaultArgs },
	},
});

export const States = appearance.States;
export const Sizes = appearance.Sizes;
export const Scheme = { ...appearance.Scheme, name: 'Scheme (Light/Dark)' };
