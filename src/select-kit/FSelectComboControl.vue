<template>
	<div ref="root" :class="[
		'fui-select', 'fui-select-combo', `fui-select-size-${size}`, attrs.class,
		{ 'has-error': error || validationMessage, 'is-open': panelOpen, 'has-combo-summary': showSummary && open },
	]" :style="attrs.style">
		<input
			v-bind="inputAttrs"
			:id="inputId"
			ref="input"
			v-model="query"
			class="fui-select-select"
			type="text"
			role="combobox"
			autocomplete="off"
			:disabled="disabled"
			:placeholder="open ? placeholderFilter : undefined"
			:aria-expanded="panelOpen"
			:aria-controls="panelOpen ? listboxId : undefined"
			:aria-activedescendant="panelOpen && highlightedIndex >= 0 ? optionId(highlightedIndex) : undefined"
			:aria-required="required || undefined"
			:aria-invalid="error || !!validationMessage || undefined"
			:aria-describedby="[attrs['aria-describedby'], validationMessage && validationId, showSummary && hasSelection && labelId].filter(Boolean).join(' ') || undefined"
			aria-autocomplete="list"
			@focus="onFocus"
			@click="openList"
			@input="openList"
			@keydown="onKeydown"
		>
		<FSelectLabel v-if="showSummary" class="fui-select-combo-label" :id="labelId"
			:options="selectedOptions" :placeholder="placeholderLabel" :format-count="formatCount" />
		<FSelectArrow :open="panelOpen" />
		<FSelectClear v-if="hasSelection && !required && !disabled"
			:label="texts.clearButtonAriaLabel ?? DEFAULT_TEXTS.clearButtonAriaLabel"
			:title="texts.clearButtonTitle ?? DEFAULT_TEXTS.clearButtonTitle" @clear="clear" />

		<select ref="formSelect" class="fui-select-combo-form" tabindex="-1" aria-hidden="true"
			:name="name" :form="form" :disabled="disabled" :required="required" :multiple="multiple" @invalid="onInvalid">
			<option v-if="!multiple" value="" :selected="!hasSelection" :disabled="required" />
			<option v-for="(value, index) in selectedValues" :key="index" :value="serializeValue(value)" selected />
		</select>

		<FSelectDropdown v-if="root"
			:open="panelOpen" :trigger-ref="root" :listbox-id="listboxId" :get-option-id="(_, index) => optionId(index)"
			:class="dropdownClass" :disabled="disabled" :teleport-to="teleportTo" open-on="manual"
			:listbox-label="attrs['aria-label']"
			:listbox-labelled-by="attrs['aria-labelledby'] || (attrs['aria-label'] ? undefined : inputId)"
			:option-list="orderedOptions" :selected-values="selectedValues" :multiple="multiple" :highlighted-index="highlightedIndex"
			:loading="loadingPage === 1" :loading-text="texts.loading ?? 'Loading…'"
			:hide-empty="!!requestError"
			:empty-text="texts.noOptions ?? DEFAULT_TEXTS.noOptions"
			:is-value-equal="isValueEqual"
			@update:open="value => { if (!value) close(); }"
			@select="choose" @pointer-interaction="reset" @mousedown.prevent @scroll.passive="onScroll"
		>
			<template v-if="$slots['option-label']" #option="slotProps">
				<slot name="option-label" v-bind="slotProps" :value="model" />
			</template>
			<template v-if="requestError || hasNext" #after-options>
				<div class="fui-select-combo-status">
					<template v-if="requestError">
						<span class="fui-select-combo-request-error" role="status">
							{{ texts.requestError ?? (flatOptions.length ? 'Could not load more options' : 'Could not load options') }}
						</span>
						<button type="button" @click="retry">{{ texts.retry ?? 'Retry' }}</button>
					</template>
					<button v-else type="button" :disabled="loadingPage != null" @click="loadNext">
						{{ loadingPage ? (texts.loading ?? 'Loading…') : (texts.loadMore ?? 'Load more') }}
					</button>
				</div>
			</template>
		</FSelectDropdown>
	</div>
	<p v-if="validationMessage" :id="validationId" role="alert" class="fui-select-combo-error">{{ validationMessage }}</p>
</template>

<script setup>
import { computed, nextTick, ref, shallowRef, useAttrs, useId, watch, watchPostEffect } from 'vue';
import FSelectDropdown from '@/select-kit/FSelectDropdown.vue';
import FSelectLabel from '@/select-kit/FSelectLabel.vue';
import FSelectArrow from '@/select-kit/FSelectArrow.vue';
import FSelectClear from '@/select-kit/FSelectClear.vue';
import { defaultIsOptionDisabled, flattenOptionList, isOptionGroup, partitionOptions } from '@/select-kit/optionList.js';
import { useListboxNavigation } from '@/select-kit/useListboxNavigation.js';
import { useOptionSource } from '@/select-kit/useOptionSource.js';
import { useResolvedOptions } from '@/select-kit/useResolvedOptions.js';
import { useSelectionModel } from '@/select-kit/useSelectionModel.js';
import { useSelectForm } from '@/select-kit/useSelectForm.js';
import { DEFAULT_TEXTS } from '../forms/FInputAutocomplete/constants.js';
import { comboProps } from './comboProps.js';

defineOptions({ inheritAttrs: false });
const model = defineModel({ default: null });
const query = defineModel('query', { type: String, default: '' });
const open = defineModel('open', { type: Boolean, default: false });
const props = defineProps({
	...comboProps,
	multiple: Boolean,
	selectedFirst: Boolean,
	formatCount: Function,
});
const emit = defineEmits(['update:option', 'update:options']);
const attrs = useAttrs();
const uid = useId();
const root = ref(null);
const input = ref(null);
const formSelect = ref(null);
const inputId = computed(() => props.id ?? props.filterInputID ?? `fui-combo-${uid}`);
const labelId = `fui-combo-value-${uid}`;
const listboxId = `fui-combo-list-${uid}`;
const optionId = index => `${listboxId}-option-${index}`;
const inputAttrs = computed(() => {
	const { class: _class, style: _style, ...rest } = attrs;
	return rest;
});

const mergeOptions = (previous, page) => {
	const seen = flattenOptionList(previous);
	const unique = option => {
		if (seen.some(item => props.isValueEqual(item.value, option.value))) return false;
		seen.push(option);
		return true;
	};
	const items = [...previous];
	for (const item of page) {
		if (!isOptionGroup(item)) {
			if (unique(item)) items.push(item);
			continue;
		}
		const options = item.options.filter(unique);
		if (!options.length) continue;
		const index = item.key == null ? -1 : items.findIndex(group => isOptionGroup(group) && group.key === item.key);
		if (index < 0) items.push({ ...item, options });
		else items[index] = { ...items[index], options: [...items[index].options, ...options] };
	}
	return items;
};

const { options, loadedPage, loadingPage, hasNext, suppressed, error: requestError, loadNext, retry } = useOptionSource({
	query,
	handler: () => props.requestHandler,
	enabled: () => open.value && !props.disabled,
	mergeOptions,
});
const panelOpen = computed(() => open.value && !props.disabled && !suppressed.value);
const flatOptions = computed(() => flattenOptionList(options.value));
const isEqual = (a, b) => props.isValueEqual(a, b);
const { selectedValues, isSelected, toggle, select, clear: clearSelection } = useSelectionModel(model, {
	multiple: () => props.multiple,
	isValueEqual: isEqual,
});
const resolver = computed(() => {
	const handler = props.requestCurrentHandler;
	if (!handler || props.multiple) return handler;
	return async ([value], context) => [await handler(value, context)];
});
const { knownOptions, selectedOptions, remember } = useResolvedOptions({
	selectedValues, options: flatOptions, handler: resolver, isEqual,
});
const hasSelection = computed(() => selectedValues.value.length > 0);
const showSummary = computed(() => (!open.value && !query.value) || (props.multiple && hasSelection.value));
const pinSelection = computed(() => props.selectedFirst && open.value && !query.value?.trim());
const openingValues = shallowRef([]);
const pinnedOptions = shallowRef([]);
watch(open, (opened) => {
	openingValues.value = opened ? [...selectedValues.value] : [];
	pinnedOptions.value = [];
}, { immediate: true, flush: 'sync' });
const valuesToPin = computed(() => props.multiple ? openingValues.value : selectedValues.value);
const findOption = (items, value) => items.find(option => option && isEqual(option.value, value));
watch([pinSelection, valuesToPin, knownOptions, flatOptions, loadedPage], ([pin, values, known, results, page]) => {
	if (!pin) return;

	const next = [];
	for (const value of values) {
		if (findOption(next, value)) continue;
		const previous = findOption(pinnedOptions.value, value);
		const fromResults = findOption(results, value);
		const option = fromResults ?? findOption(known, value) ?? previous;
		// A row first discovered on a later page stays there while this list is open.
		if (option && (previous || page <= 1 || !fromResults)) next.push(option);
	}
	pinnedOptions.value = next;
}, { immediate: true });
const orderedOptions = computed(() => {
	if (!pinSelection.value || !pinnedOptions.value.length) return options.value;
	const { matching, rest } = partitionOptions(options.value, option => findOption(pinnedOptions.value, option.value));
	return [...pinnedOptions.value.map(option => findOption(matching, option.value) ?? option), ...rest];
});
const navigationOptions = computed(() => orderedOptions.value === options.value
	? flatOptions.value
	: flattenOptionList(orderedOptions.value));
watch(selectedOptions, (options) => {
	if (props.multiple) emit('update:options', options);
	else emit('update:option', options[0] ?? null);
});
const { highlightedIndex, highlightedOption, move, reset } = useListboxNavigation(navigationOptions, {
	getOptionKey: option => option.value,
});

const openList = () => {
	if (!props.disabled) open.value = true;
};
let suppressFocusOpen = false;
const onFocus = () => {
	if (!suppressFocusOpen) openList();
};
const focus = () => {
	suppressFocusOpen = true;
	input.value?.focus();
	suppressFocusOpen = false;
};
const close = () => { open.value = false; };
watch(open, value => {
	if (!value) {
		query.value = '';
		reset();
	}
}, { flush: 'sync' });
watch(() => props.disabled, disabled => { if (disabled) close(); });
watch(query, reset, { flush: 'sync' });

const choose = option => {
	if (props.disabled || defaultIsOptionDisabled(option)) return;
	if (props.multiple) {
		if (!isSelected(option)) remember(option);
		toggle(option);
		return;
	}
	if (isSelected(option) && !props.required) clearSelection();
	else {
		remember(option);
		select(option);
	}
	close();
	focus();
};
const clear = () => {
	clearSelection();
	query.value = '';
	close();
	focus();
};
const onKeydown = event => {
	if (event.isComposing || event.keyCode === 229) return;
	if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
		event.preventDefault();
		openList();
		if (event.key === 'ArrowDown' && (hasNext.value || requestError.value)) {
			const lastEnabledIndex = navigationOptions.value.findLastIndex(option => !defaultIsOptionDisabled(option));
			if (highlightedIndex.value === lastEnabledIndex) {
				if (requestError.value) void retry();
				else void loadNext();
				return;
			}
		}
		move(event.key === 'ArrowDown' ? 1 : -1);
	} else if (event.key === 'Enter' && panelOpen.value) {
		event.preventDefault();
		if (highlightedOption.value) choose(highlightedOption.value);
		else if (requestError.value) void retry();
		else void loadNext();
	} else if (event.key === 'Escape' && open.value) {
		event.preventDefault();
		event.stopPropagation();
		close();
	} else if (event.key === 'Tab') {
		close();
	}
};
const onScroll = ({ currentTarget: panel }) => {
	if (panel.scrollHeight - panel.scrollTop - panel.clientHeight <= 24) void loadNext();
};

const syncFormSelect = () => {
	const element = formSelect.value;
	if (!element) return;
	if (props.multiple) {
		for (const option of element.options) option.selected = true;
	} else {
		element.selectedIndex = hasSelection.value ? 1 : 0;
	}
};
const { onInvalid, validationId, validationMessage } = useSelectForm({
	formSelect, formId: () => props.form, focus, close, snapshot: () => props.multiple ? [...selectedValues.value] : model.value,
	restore(value) {
		model.value = props.multiple ? [...value] : value;
		query.value = '';
		nextTick(syncFormSelect);
	},
});
watchPostEffect(() => {
	void selectedValues.value.length;
	syncFormSelect();
	if (validationMessage.value) validationMessage.value = formSelect.value?.validationMessage ?? '';
});
watch(() => [props.required, props.disabled], () => {
	if (validationMessage.value) validationMessage.value = formSelect.value?.validationMessage ?? '';
}, { flush: 'post' });

defineExpose({ open: openList, close, focus });
</script>
