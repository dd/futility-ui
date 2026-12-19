<template>
	<div
		ref="root"
		:class="[
			'fui-input', 'fui-input-text', 'fui-input-autocomplete', `fui-input-size-${size}`, attrs.class,
			{ 'has-error': error, 'has-slot_end': canClear },
		]"
		:style="attrs.style"
	>
		<input
			ref="input"
			v-model="model"
			v-bind="inputAttrs"
			:id="inputId"
			type="text"
			class="fui-input-input"
			role="combobox"
			:autocomplete="attrs.autocomplete ?? 'off'"
			:disabled="disabled"
			:readonly="readonly"
			:required="required"
			:name="name"
			:form="form"
			:placeholder="placeholder"
			:aria-expanded="panelOpen"
			:aria-controls="panelOpen ? listboxId : undefined"
			:aria-activedescendant="panelOpen && highlightedIndex >= 0 ? optionId(highlightedIndex) : undefined"
			:aria-invalid="error || undefined"
			aria-autocomplete="list"
			@focus="show"
			@click="show"
			@input="showOnInput"
			@blur="close"
			@keydown="onInputKeydown"
		>
		<ClearButton
			v-if="canClear"
			:aria-label="texts.clearButtonAriaLabel ?? DEFAULT_TEXTS.clearButtonAriaLabel"
			:title="texts.clearButtonTitle ?? DEFAULT_TEXTS.clearButtonTitle"
			@mousedown.prevent
		/>

		<FSelectDropdown
			v-if="root"
			:open="panelOpen"
			:trigger-ref="root"
			:listbox-id="listboxId"
			:get-option-id="(_, index) => optionId(index)"
			:class="dropdownClass"
			:teleport-to="teleportTo"
			:listbox-label="attrs['aria-label']"
			:listbox-labelled-by="attrs['aria-labelledby'] || (attrs['aria-label'] ? undefined : inputId)"
			open-on="manual"
			:option-list="options"
			:highlighted-index="highlightedIndex"
			:loading="loadingPage === 1"
			:loading-text="texts.loading ?? 'Loading…'"
			:hide-empty="!!requestError"
			:empty-text="texts.noOptions ?? 'No suggestions'"
			@update:open="value => { if (!value) close(); }"
			@select="choose"
			@pointer-interaction="reset"
			@mousedown.prevent
			@scroll.passive="onScroll"
		>
			<template v-if="$slots['option-label']" #option="slotProps">
				<slot name="option-label" v-bind="slotProps" :value="model" />
			</template>
			<template #after-options>
				<FOptionLoadStatus :error="!!requestError" :has-options="!!flatOptions.length" :has-next="hasNext"
					:loading="loadingPage != null" :texts="texts" @retry="retry" @load-more="loadNext" />
			</template>
		</FSelectDropdown>
	</div>
</template>

<script setup>
import { computed, provide, ref, useAttrs, useId, watch } from 'vue';
import ClearButton from '@/forms/FInput/ClearButton.vue';
import FOptionLoadStatus from '@/select-kit/FOptionLoadStatus.vue';
import FSelectDropdown from '@/select-kit/FSelectDropdown.vue';
import { defaultIsOptionDisabled, flattenOptionList, getOptionText, mergeOptionPages } from '@/select-kit/optionList.js';
import { useOptionSource } from '@/select-kit/useOptionSource.js';
import { useSearchListbox } from '@/select-kit/useSearchListbox.js';
import { useSelectForm } from '@/select-kit/useSelectForm.js';
import { DEFAULT_TEXTS, SIZE_CHOICES } from './constants.js';

defineOptions({ name: 'FInputAutocomplete', inheritAttrs: false });

/** The text in the input, including text entered without choosing a suggestion. */
const model = defineModel({ type: String, default: '' });
const props = defineProps({
	/** Loads suggestions for (text, page, { signal }). */
	requestHandler: { type: Function, required: true },
	/** Text inserted when a suggestion is chosen. Defaults to its label. */
	getSuggestionText: { type: Function, default: getOptionText },
	id: String,
	name: String,
	form: String,
	placeholder: String,
	size: { type: String, default: 'm', validator: value => SIZE_CHOICES.includes(value) },
	disabled: Boolean,
	readonly: Boolean,
	required: Boolean,
	error: Boolean,
	/** Shows the clear button for a filled, editable field. */
	showClearButton: { type: Boolean, default: true },
	/** Overrides `noOptions`, `loading`, `requestError`, `retry`, `loadMore`, `clearButtonAriaLabel` and `clearButtonTitle`. */
	texts: { type: Object, default: () => ({}) },
	dropdownClass: [String, Array, Object],
	teleportTo: { type: [String, Object], default: 'body' },
});
const emit = defineEmits(['select']);
const attrs = useAttrs();
const uid = useId();
const root = ref(null);
const input = ref(null);
const open = ref(false);
const inputId = computed(() => props.id ?? `fui-autocomplete-${uid}`);
const listboxId = `fui-autocomplete-list-${uid}`;
const optionId = index => `${listboxId}-option-${index}`;
const inputAttrs = computed(() => {
	const { class: _class, style: _style, ...rest } = attrs;
	return rest;
});
const editable = computed(() => !props.disabled && !props.readonly);
const canClear = computed(() => props.showClearButton && editable.value && !!model.value);

const { options, loadingPage, hasNext, suppressed, error: requestError, loadNext, retry } = useOptionSource({
	query: () => model.value ?? '',
	handler: () => props.requestHandler,
	enabled: () => open.value && editable.value,
	mergeOptions: (previous, page) => mergeOptionPages(previous, page, Object.is),
});
const flatOptions = computed(() => flattenOptionList(options.value));
const panelOpen = computed(() => open.value && editable.value && !suppressed.value);
const show = () => { if (editable.value) open.value = true; };
const close = () => { open.value = false; };
const showOnInput = (event) => {
	if (!event.target.composing) show();
};
const focus = () => input.value?.focus();

const choose = (option) => {
	if (!editable.value || defaultIsOptionDisabled(option)) return;
	close();
	model.value = String(props.getSuggestionText(option) ?? '');
	emit('select', option);
};

const clear = () => {
	if (!editable.value) return;
	close();
	model.value = '';
	focus();
};
provide('clearValue', clear);
const { highlightedIndex, reset, onKeydown, onScroll } = useSearchListbox({
	options: flatOptions, open, panelOpen, show, close, choose, hasNext, error: requestError,
	loadNext, retry, submitOnEnter: true,
});
const onInputKeydown = (event) => {
	if (editable.value) onKeydown(event);
};
watch([model, open], reset, { flush: 'sync' });
watch(editable, value => { if (!value) close(); });

useSelectForm({
	formSelect: input, formId: () => props.form, snapshot: () => model.value,
	restore: value => { model.value = value; },
	focus, close, useNativeValidation: () => true,
});
defineExpose({ focus, clear, close });
</script>
