<template>
	<div ref="root" :class="[
		'fui-select', 'fui-select-combo', `fui-select-size-${size}`, attrs.class,
		{ 'has-error': error || validationMessage, 'is-open': panelOpen },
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
			:aria-describedby="[attrs['aria-describedby'], validationMessage && validationId, !open && !query && current && labelId].filter(Boolean).join(' ') || undefined"
			aria-autocomplete="list"
			@focus="onFocus"
			@click="openList"
			@input="openList"
			@keydown="onKeydown"
		>
		<FSelectLabel v-if="!open && !query" class="fui-select-combo-label" :id="labelId"
			:options="current ? [current] : []" :placeholder="placeholderLabel" />
		<FSelectArrow :open="panelOpen" />
		<FSelectClear v-if="current && !required && !disabled"
			:label="texts.clearButtonAriaLabel ?? DEFAULT_TEXTS.clearButtonAriaLabel"
			:title="texts.clearButtonTitle ?? DEFAULT_TEXTS.clearButtonTitle" @clear="clear" />

		<select ref="formSelect" class="fui-select-combo-form" tabindex="-1" aria-hidden="true"
			:name="name" :form="form" :disabled="disabled" :required="required" @invalid="onInvalid">
			<option value="" :selected="model == null" :disabled="required" />
			<option v-if="model != null" :value="serializeValue(model)" selected />
		</select>

		<FSelectDropdown v-if="root"
			:open="panelOpen" :trigger-ref="root" :listbox-id="listboxId" :get-option-id="(_, index) => optionId(index)"
			:class="dropdownClass" :disabled="disabled" :teleport-to="teleportTo" open-on="manual"
			:listbox-label="attrs['aria-label']"
			:listbox-labelled-by="attrs['aria-labelledby'] || (attrs['aria-label'] ? undefined : inputId)"
			:option-list="orderedOptions" :selected-values="model == null ? [] : [model]" :highlighted-index="highlightedIndex"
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
import { SIZE_CHOICES } from '@/select-kit/constants.js';
import { defaultIsOptionDisabled, flattenOptionList, isOptionGroup, isSelectValueEqual, promoteOptions } from '@/select-kit/optionList.js';
import { useListboxNavigation } from '@/select-kit/useListboxNavigation.js';
import { useOptionSource } from '@/select-kit/useOptionSource.js';
import { useResolvedOption } from '@/select-kit/useResolvedOption.js';
import { useSelectForm } from '@/select-kit/useSelectForm.js';
import { DEFAULT_TEXTS } from '../../FInputAutocomplete/constants.js';

defineOptions({ name: 'FSelectCombo', inheritAttrs: false });
const model = defineModel({ default: null });
const query = defineModel('query', { type: String, default: '' });
const open = defineModel('open', { type: Boolean, default: false });
const props = defineProps({
	/** Loads a page using (query, page, { signal }). */
	requestHandler: { type: Function, required: true },
	/** Resolves one selected value using (value, { signal }). */
	requestCurrentHandler: Function,
	/** Shows the resolved selection first while the query is empty. */
	selectedFirst: Boolean,
	/** Legacy alias for the search input ID. */
	filterInputID: String,
	id: String,
	name: String,
	form: String,
	required: Boolean,
	disabled: Boolean,
	error: Boolean,
	placeholderLabel: { type: String, default: 'Select…' },
	placeholderFilter: { type: String, default: 'Search…' },
	size: { type: String, default: 'm', validator: value => SIZE_CHOICES.includes(value) },
	texts: { type: Object, default: () => ({}) },
	dropdownClass: [String, Array, Object],
	teleportTo: { type: [String, Object], default: 'body' },
	isValueEqual: { type: Function, default: isSelectValueEqual },
	serializeValue: {
		type: Function,
		default: value => typeof value === 'object' ? JSON.stringify(value) : String(value),
	},
});
const emit = defineEmits(['update:option']);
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
const { current, known, remember } = useResolvedOption({
	model, options: flatOptions, handler: () => props.requestCurrentHandler,
	isEqual: (a, b) => props.isValueEqual(a, b),
});
const pinSelection = computed(() => props.selectedFirst && open.value && !query.value?.trim());
const pinnedOption = shallowRef(null);
watch([pinSelection, known, loadedPage], ([pin, option, page]) => {
	if (!pin || !option) {
		pinnedOption.value = null;
		return;
	}
	// A row first discovered on a later page stays in that page until the next open.
	if (page <= 1 || !flatOptions.value.includes(option)) pinnedOption.value = option;
}, { immediate: true });
const orderedOptions = computed(() => {
	const pinned = pinnedOption.value;
	if (!pinSelection.value || !pinned || !known.value || !props.isValueEqual(pinned.value, model.value)) return options.value;
	return promoteOptions(options.value, option => props.isValueEqual(option.value, model.value), known.value);
});
const navigationOptions = computed(() => orderedOptions.value === options.value
	? flatOptions.value
	: flattenOptionList(orderedOptions.value));
watch(current, option => emit('update:option', option));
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
	if (model.value != null && props.isValueEqual(option.value, model.value) && !props.required) {
		model.value = null;
	} else {
		model.value = option.value;
		remember(option);
	}
	close();
	focus();
};
const clear = () => {
	model.value = null;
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
	if (formSelect.value) formSelect.value.selectedIndex = model.value == null ? 0 : 1;
};
const { onInvalid, validationId, validationMessage } = useSelectForm({
	formSelect, formId: () => props.form, focus, close, snapshot: () => model.value,
	restore(value) {
		model.value = value;
		query.value = '';
		nextTick(syncFormSelect);
	},
});
watchPostEffect(() => {
	syncFormSelect();
	if (validationMessage.value) validationMessage.value = formSelect.value?.validationMessage ?? '';
});
watch(() => [props.required, props.disabled], () => {
	if (validationMessage.value) validationMessage.value = formSelect.value?.validationMessage ?? '';
}, { flush: 'post' });

defineExpose({ open: openList, close, focus });
</script>
