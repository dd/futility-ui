<template>
	<div ref="toolbarRoot" class="fui-data-toolbar" :data-fui-toolbar-size="size" role="group" :aria-label="text('toolbar')">
		<div v-if="hasControls" ref="controlsRoot" class="fui-data-toolbar-controls">
			<FButton
				v-if="showFilters"
				class="fui-data-toolbar-icon fui-data-toolbar-filter"
				design="transparent"
				color="gray-200"
				icon="square"
				:size="buttonSize"
				:disabled="disabled"
				:aria-label="text('filters', filterCount)"
				:title="text('filters', filterCount)"
				:aria-expanded="filtersOpen"
				:aria-controls="filtersControls"
				@click="emit('toggleFilters')"
			>
				<FIcon name="filter_outline" />
				<span v-if="filterCount > 0" class="fui-data-toolbar-badge" aria-hidden="true">
					{{ filterCount > 99 ? '99+' : filterCount }}
				</span>
			</FButton>
			<FButton
				v-if="showRefresh"
				class="fui-data-toolbar-icon"
				design="transparent"
				color="gray-200"
				icon="square"
				:size="buttonSize"
				:disabled="disabled"
				:busy="refreshing"
				no-busy-loader
				:aria-label="text('refresh')"
				:title="text('refresh')"
				@click="emit('refresh')"
			>
				<FIcon name="refresh" :class="{ 'is-refreshing': refreshing }" />
			</FButton>
			<FButton
				v-if="showSave"
				class="fui-data-toolbar-icon"
				design="transparent"
				color="gray-200"
				icon="square"
				:size="buttonSize"
				:disabled="disabled || saveDisabled"
				:busy="saving"
				:aria-label="text('save')"
				:title="text('save')"
				@click="emit('save')"
			>
				<FIcon name="floppy_disk_alt_outline" />
			</FButton>
			<slot name="controls" :size="buttonSize" :disabled="disabled" />
		</div>

		<div v-if="hasBulk" ref="bulkRoot" class="fui-data-toolbar-bulk" :class="{ 'has-controls': hasControls, 'is-wrapped': bulkWrapped }">
			<slot name="actions" :size="buttonSize" :disabled="disabled" :selected-count="selectedCount" :total-count="totalCount" :all-selected="allSelected">
				<FStack v-if="actionOptions" class="fui-data-toolbar-actions" :aria-label="text('action')">
					<FSelect
						v-model="action"
						:option-list="actionOptions"
						:placeholder="text('action')"
						:aria-label="text('action')"
						:size="inputSize"
						:disabled="disabled || actionBusy || !enabledActions.length"
						:show-clear-button="false"
						:teleport-to="teleportTo"
					/>
					<FButton
						class="fui-data-toolbar-execute"
						color="gray-300"
						:size="buttonSize"
						:disabled="!canExecute"
						:busy="actionBusy"
						@click="execute"
					>
						{{ text('execute') }}
					</FButton>
				</FStack>
			</slot>
			<slot name="selection" :selected-count="selectedCount" :total-count="totalCount" :all-selected="allSelected">
				<span v-if="hasSelectionSummary" class="fui-data-toolbar-selection" role="status">
					{{ allSelected ? text('allSelected', totalCount) : text('selected', selectedCount, totalCount) }}
				</span>
			</slot>
		</div>

		<div v-if="showSearch || $slots.menu" ref="endRoot" class="fui-data-toolbar-end" :class="{ 'has-search': showSearch, 'is-wrapped': endWrapped }">
			<FInput
				v-if="showSearch"
				v-model="search"
				type="search"
				class="fui-data-toolbar-search"
				:size="inputSize"
				:disabled="disabled"
				:aria-label="text('search')"
				:placeholder="text('search')"
				:title="searchTooltip"
			/>
			<FDropdown
				v-if="$slots.menu"
				appearance="menu"
				placement="bottom-end"
				:disabled="disabled"
				:teleport-to="teleportTo"
			>
				<template #trigger="{ triggerAttrs, open }">
					<slot name="menu-trigger" :trigger-attrs="triggerAttrs" :open="open" :size="buttonSize" :disabled="disabled">
						<FButton
							v-bind="triggerAttrs"
							class="fui-data-toolbar-icon fui-data-toolbar-menu"
							design="transparent"
							color="gray-200"
							icon="square"
							:size="buttonSize"
							:disabled="disabled"
							:aria-label="text('menu')"
							:title="text('menu')"
						>
							<FIcon name="dots_vertical" :stroke-width="2.6" />
						</FButton>
					</slot>
				</template>
				<template #default="{ close, open }">
					<slot name="menu" :close="close" :open="open" />
				</template>
			</FDropdown>
		</div>
	</div>
</template>

<script setup>
import { computed, defineAsyncComponent, onBeforeUnmount, ref, useSlots } from 'vue';
import { useResizeObserver } from '@vueuse/core';
import FButton from '@/FButton';
import FDropdown from '@/FDropdown';
import FIcon from '@/FIcon';
import FInput from '@/forms/FInput';
import FStack from '@/FStack';
import { flattenOptionList, isSelectValueEqual } from '@/select-kit/optionList.js';

const FSelect = defineAsyncComponent(() => import('../forms/select/FSelect/index.vue'));

defineOptions({ name: 'FDataToolbar' });

/** Current search text. The page decides when to request data. */
const search = defineModel('search', { type: String, default: '' });
/** Selected bulk action value. */
const action = defineModel('action', { default: null });

const props = defineProps({
	/** Common size of the built-in controls (s: 28 px, m: 36 px, xl: 42 px). */
	size: { type: String, default: 'm', validator: value => ['s', 'm', 'xl'].includes(value) },
	/** Disables the built-in controls. */
	disabled: Boolean,
	/** Shows the filter button. */
	showFilters: Boolean,
	/** Number of active filters, calculated by the page. */
	filterCount: { type: Number, default: 0, validator: value => Number.isInteger(value) && value >= 0 },
	/** Whether the externally rendered filter panel is open. */
	filtersOpen: { type: Boolean, default: undefined },
	/** ID of the externally rendered filter panel. */
	filtersControls: String,
	/** Shows the refresh button. */
	showRefresh: Boolean,
	/** Indicates an in-progress refresh and prevents repeated clicks. */
	refreshing: Boolean,
	/** Shows the save button. */
	showSave: Boolean,
	/** Disables saving independently of the other controls. */
	saveDisabled: Boolean,
	/** Indicates an in-progress save. */
	saving: Boolean,
	/** Shows the search input. */
	showSearch: Boolean,
	/** Optional hint for search syntax. */
	searchTooltip: String,
	/** Bulk actions in the FSelect option-list format. */
	actionOptions: Array,
	/** Prevents execution of the selected action. */
	actionDisabled: Boolean,
	/** Indicates an in-progress action and locks the action controls. */
	actionBusy: Boolean,
	/** Number of explicitly selected items. Omit when selection is not tracked. */
	selectedCount: Number,
	/** Total result count. */
	totalCount: Number,
	/** Indicates that all matching items are selected, including across pages. */
	allSelected: Boolean,
	/** Target for the additional menu's teleport. */
	teleportTo: { type: [String, Object], default: 'body' },
	/** Overrides labels, tooltips and selection summaries. */
	texts: { type: Object, default: () => ({}) },
});

const emit = defineEmits(['toggleFilters', 'refresh', 'save', 'execute']);
const slots = useSlots();

const inputSize = computed(() => props.size === 'xl' ? 'm' : 's');
const buttonSize = computed(() => props.size === 's' ? '2xs' : inputSize.value);

/* Labels and selection summary */

const DEFAULT_TEXTS = {
	toolbar: 'Data controls',
	filters: count => count ? `Filters (${count} active)` : 'Filters',
	refresh: 'Refresh',
	save: 'Save',
	search: 'Search',
	menu: 'More actions',
	action: 'Action',
	execute: 'Execute',
	selected: (selected, total) => total == null ? `Selected ${selected}` : `Selected ${selected} of ${total}`,
	allSelected: total => total == null ? 'All items selected' : `All ${total} selected`,
};

function text(key, ...args) {
	const value = props.texts[key] ?? DEFAULT_TEXTS[key];
	return typeof value === 'function' ? value(...args) : value;
}

/* Optional sections and action availability */

const hasControls = computed(() => props.showFilters || props.showRefresh || props.showSave || Boolean(slots.controls));
const hasSelectionSummary = computed(() => props.selectedCount != null || props.allSelected);
const hasBulk = computed(() => Boolean(props.actionOptions || slots.actions || slots.selection || hasSelectionSummary.value));
const enabledActions = computed(() => flattenOptionList(props.actionOptions ?? []).filter(option => !option.disabled && option.value != null));
const hasSelection = computed(() => props.allSelected ? props.totalCount !== 0 : props.selectedCount == null || props.selectedCount > 0);
const canExecute = computed(() => !props.disabled && !props.actionDisabled && !props.actionBusy && hasSelection.value
	&& action.value != null && enabledActions.value.some(option => isSelectValueEqual(option.value, action.value)));

function execute() {
	if (canExecute.value) emit('execute', action.value);
}


/* Responsive groups */

const toolbarRoot = ref(null);
const controlsRoot = ref(null);
const bulkRoot = ref(null);
const endRoot = ref(null);
const bulkWrapped = ref(false);
const endWrapped = ref(false);
let layoutFrame;

// Compare actual vertical positions rather than viewport breakpoints. Keep the
// intrinsic flex bases unchanged when a later row is allowed to grow.
function measureRows() {
	const first = controlsRoot.value ?? bulkRoot.value ?? endRoot.value;
	if (!first) return;

	const firstBottom = first.getBoundingClientRect().bottom;
	const isLaterRow = element => Boolean(element && element !== first && element.getBoundingClientRect().top >= firstBottom - 1);
	bulkWrapped.value = isLaterRow(bulkRoot.value);
	endWrapped.value = isLaterRow(endRoot.value);
}

useResizeObserver([toolbarRoot, controlsRoot, bulkRoot, endRoot], () => {
	cancelAnimationFrame(layoutFrame);
	layoutFrame = requestAnimationFrame(measureRows);
});
onBeforeUnmount(() => cancelAnimationFrame(layoutFrame));
</script>
