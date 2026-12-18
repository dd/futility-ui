<template>
	<div
		:class="['fui-tag-panel', `fui-tag-panel-size-${size}`, { 'has-error': error }]"
		role="group"
		:aria-label="label || undefined"
		:aria-invalid="error || undefined"
	>
		<div class="fui-tag-panel-controls">
			<slot
				name="control"
				:select-all="selectAll"
				:clear="clear"
				:selected="selected"
				:action-color="actionColor"
				:action-size="actionSize"
			>
				<FButton
					class="fui-tag-panel-action"
					design="transparent"
					:size="actionSize"
					:color="actionColor"
					type="button"
					:disabled="!canSelectAll"
					@click="selectAll"
				>
					{{ text('selectAll') }}
				</FButton>
				<FButton
					class="fui-tag-panel-action"
					design="transparent"
					:size="actionSize"
					:color="actionColor"
					type="button"
					:disabled="!canClear"
					@click="clear"
				>
					{{ text('clear') }}
				</FButton>
			</slot>
		</div>
		<div class="fui-tag-panel-content" :class="{ 'is-collapsed': collapsed }" :style="contentStyle">
			<div class="fui-tag-panel-viewport">
				<div :id="listId" ref="optionsRoot" class="fui-tag-panel-options" @keydown="navigateTags">
					<template v-for="item in items" :key="item.key">
						<div
							v-if="item.type === 'group'"
							:inert="!isVisible(item.index)"
							:aria-hidden="!isVisible(item.index) || undefined"
							class="fui-tag-panel-group"
						>
							{{ item.label }}
						</div>
						<FTagPanelChip
							v-else
							:inert="!isVisible(item.index)"
							:aria-hidden="!isVisible(item.index) || undefined"
							:model-value="isSelected(item.option.value)"
							:label="getOptionText(item.option)"
							:color="item.option.color ?? item.group?.color ?? chipColor"
							:size="chipSize"
							:disabled="disabled || item.option.disabled"
							:readonly="readonly"
							:tab-index="item.key === tabStopKey ? 0 : -1"
							:data-option-index="item.index"
							@focusin="highlightTag(item.key)"
							@update:model-value="toggle(item.option, $event)"
						/>
					</template>
					<p v-if="!options.length" class="fui-tag-panel-empty">{{ text('empty') }}</p>
				</div>
			</div>
			<div v-if="clippedCount" class="fui-tag-panel-footer">
				<FButtonText
					type="button"
					class="fui-tag-panel-expand"
					:aria-label="expandLabel"
					:title="expandLabel"
					:aria-expanded="expanded"
					:aria-controls="listId"
					@click="toggleExpanded"
				>
					<span class="fui-tag-panel-expand-label">
						{{ expandText }}
						<FIcon :name="expanded ? 'chevron_up' : 'chevron_down'" />
					</span>
				</FButtonText>
			</div>
		</div>
	</div>
</template>

<script setup>
import { computed, nextTick, ref, toRef, useId } from 'vue';
import FButton from '@/FButton';
import FButtonText from '@/FButtonText';
import FIcon from '@/FIcon';
import {
	createListKeyResolver,
	getOptionText,
	isSelectValueEqual,
	normalizeOptionList,
} from '@/select-kit/optionList.js';
import { useListboxNavigation } from '@/select-kit/useListboxNavigation.js';
import FTagPanelChip from './FTagPanelChip.vue';
import { BUTTON_SIZE_BY_PANEL_SIZE, CHIP_SIZE_BY_PANEL_SIZE, SIZE_CHOICES } from './constants.js';
import { useTagPanelCollapse } from './useTagPanelCollapse.js';

defineOptions({ name: 'FTagPanel' });

/** Selected option values. */
const model = defineModel({ type: Array, default: () => [] });

const props = defineProps({
	/** Flat options and groups with their own options. Either can specify a chip color. */
	optionList: { type: Array, default: () => [] },
	/** Accessible name when the panel is used on its own. */
	label: String,
	/** Size of the panel's actions, chips and spacing. */
	size: { type: String, default: 'm', validator: value => SIZE_CHOICES.includes(value) },
	/** Default chip color. An option color takes precedence over its group color. */
	chipColor: { type: String, default: 'surface' },
	/** Maximum height of the collapsed option area in CSS pixels. Partially visible tags remain editable. Pass null to show all tags. */
	maxVisiblePx: { type: Number, default: 82, validator: value => Number.isFinite(value) && value > 0 },
	/** Disables editing and removes the options from the tab order. */
	disabled: Boolean,
	/** Highlights the panel as invalid. */
	error: Boolean,
	/** Allows focus and opening the full list while preventing edits. */
	readonly: Boolean,
	/** Text overrides for controls, the hidden selection count and the empty state. */
	texts: { type: Object, default: () => ({}) },
});

/* Localized texts */

const DEFAULT_TEXTS = {
	selectAll: 'Select all',
	clear: 'Clear',
	expand: 'Show all',
	collapse: 'Show less',
	hiddenOptions: count => count === 1 ? '1 hidden option' : `${count} hidden options`,
	hiddenSelected: count => `${count} selected among hidden options`,
	empty: 'No options',
};

function text(key, count) {
	const value = props.texts[key] ?? DEFAULT_TEXTS[key];
	return typeof value === 'function' ? value(count) : value;
}


/* Options and groups */

const listId = useId();
const optionsRoot = ref(null);
const resolveKey = createListKeyResolver();

const normalized = computed(() => normalizeOptionList(props.optionList));
const options = computed(() => normalized.value.options);
const items = computed(() => {
	const optionRow = row => ({ ...row, key: resolveKey('option', row.option.value) });

	return normalized.value.items.flatMap(item => {
		if (item.type !== 'group') return optionRow(item);
		return [
			{
				type: 'group',
				key: resolveKey('group', item.key),
				index: item.options[0].index,
				label: item.group.label,
			},
			...item.options.map(optionRow),
		];
	});
});


/* Selection and actions */

const selected = computed(() => model.value ?? []);
const editable = computed(() => !props.disabled && !props.readonly);
const enabledOptions = computed(() => options.value.filter(option => !option.disabled));
const canSelectAll = computed(() => editable.value && enabledOptions.value.some(option => !isSelected(option.value)));
const canClear = computed(() => editable.value && selected.value.length > 0);
const actionColor = computed(() => props.error ? 'red' : 'gray-100');
const actionSize = computed(() => BUTTON_SIZE_BY_PANEL_SIZE[props.size]);
const chipSize = computed(() => CHIP_SIZE_BY_PANEL_SIZE[props.size]);

function isSelected(value) {
	return selected.value.some(current => isSelectValueEqual(current, value));
}

function toggle(option, checked) {
	if (!editable.value || option.disabled || checked === isSelected(option.value)) return;
	model.value = checked
		? [...selected.value, option.value]
		: selected.value.filter(value => !isSelectValueEqual(value, option.value));
}

function selectAll() {
	if (!canSelectAll.value) return;
	const next = [...selected.value];
	for (const option of enabledOptions.value) {
		if (!next.some(value => isSelectValueEqual(value, option.value))) next.push(option.value);
	}
	model.value = next;
}

function clear() {
	if (canClear.value) model.value = [];
}


/* Collapse and disclosure */

const { expanded, collapsed, clippedOptions, contentStyle, isVisible } = useTagPanelCollapse(
	optionsRoot, items, toRef(props, 'maxVisiblePx')
);

const clippedCount = computed(() => clippedOptions.value.length);
const clippedSelectedCount = computed(() => clippedOptions.value
	.filter(index => isSelected(options.value[index]?.value)).length);
const expandText = computed(() => expanded.value ? text('collapse') : text('expand', clippedCount.value));
const expandLabel = computed(() => {
	if (expanded.value) return expandText.value;
	const parts = [expandText.value, text('hiddenOptions', clippedCount.value)];
	if (clippedSelectedCount.value) parts.push(text('hiddenSelected', clippedSelectedCount.value));
	return parts.join(' · ');
});


/* Keyboard navigation */

const focusableTags = computed(() => props.disabled ? [] : items.value.filter(item =>
	item.option && !item.option.disabled && isVisible(item.index)
));
const { highlightedOption, highlight, move, first, last } = useListboxNavigation(focusableTags, {
	getOptionKey: item => item.key,
});
const tabStopKey = computed(() => highlightedOption.value?.key
	?? focusableTags.value.find(item => isSelected(item.option.value))?.key
	?? focusableTags.value[0]?.key);

function highlightTag(key) {
	highlight(focusableTags.value.findIndex(item => item.key === key));
}

function focusTag(item) {
	if (item) optionsRoot.value?.querySelector(`[data-option-index="${item.index}"] input`)?.focus();
}

function navigateTags(event) {
	if (event.altKey || event.ctrlKey || event.metaKey) return;

	switch (event.key) {
		case 'ArrowDown':
		case 'ArrowRight':
			move(1);
			break;
		case 'ArrowUp':
		case 'ArrowLeft':
			move(-1);
			break;
		case 'Home':
			first();
			break;
		case 'End':
			last();
			break;
		default:
			return;
	}
	event.preventDefault();
	focusTag(highlightedOption.value);
}

async function toggleExpanded(event) {
	expanded.value = !expanded.value;
	if (!expanded.value || event.detail !== 0) return;

	await nextTick();
	focusTag(focusableTags.value.find(item => clippedOptions.value.includes(item.index)));
}

</script>
