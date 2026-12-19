<template>
	<div
		:class="rootClass"
		:style="attrs.style"
	>
		<select
			v-bind="isNative ? controlAttrs : {}"
			:id="isNative ? id : undefined"
			ref="nativeSelectRef"
			:class="{
				'fui-select-select': isNative,
				'is-placeholder': isNative && !labelOptions.length,
				'fui-select-custom-native': !isNative,
			}"
			:name="name"
			:form="form"
			:tabindex="isNative ? attrs.tabindex : -1"
			:aria-hidden="isNative ? undefined : 'true'"
			:disabled="disabled"
			:required="required && !readonly"
			:aria-invalid="error || validationMessage ? 'true' : undefined"
			@invalid="onInvalid"
			@change="onNativeChange"
		>
			<option :disabled="required" :value="required ? '' : serializeValue(emptyOptionValue)" hidden>{{ placeholder }}</option>
			<option v-if="fallbackOption" :value="serializeValue(model)" hidden>{{ getOptionText(fallbackOption) }}</option>
			<template v-for="item in normalizedItems" :key="item.type === 'group' ? `group-${item.key}` : `option-${item.index}`">
				<optgroup v-if="item.type === 'group'" :label="item.group.label">
					<option
						v-for="entry in item.options"
						:key="entry.index"
						:value="serializeValue(entry.index === selectedIndex ? model : entry.option.value)"
						:disabled="defaultIsOptionDisabled(entry.option)"
					>{{ getOptionText(entry.option) }}</option>
				</optgroup>
				<option
					v-else
					:value="serializeValue(item.index === selectedIndex ? model : item.option.value)"
					:disabled="defaultIsOptionDisabled(item.option)"
				>{{ getOptionText(item.option) }}</option>
			</template>
		</select>

		<FSelectDropdown
			v-if="!isNative"
			ref="dropdownRef"
			:open="isOpen && !readonly"
			@update:open="isOpen = $event && !readonly"
			:class="[ 'fui-select-custom-dropdown', dropdownClass ]"
			open-on="manual"
			:listbox-label="attrs['aria-label']"
			:listbox-labelled-by="attrs['aria-labelledby'] || (attrs['aria-label'] ? undefined : triggerId)"
			:option-list="effectiveOptionList"
			:density="density"
			:selected-values="selectedValues"
			:highlighted-index="highlightedIndex"
			:empty-text="emptyText"
			:is-value-equal="isValueEqual"
			:get-option-key="getOptionKey"
			:get-group-key="getGroupKey"
			:option-component="optionComponent"
			:disabled="disabled"
			:placement="placement"
			:offset="offset"
			:teleport-to="teleportTo"
			@select="selectOption"
			@pointer-interaction="onOptionPointerInteraction"
			@keydown="onListboxKeydown"
		>
			<template #trigger="{ listboxId }">
				<button
					ref="triggerRef"
					v-bind="controlAttrs"
					:id="triggerId"
					type="button"
					class="fui-select-select fui-select-custom-trigger"
					:disabled="disabled"
					:role="readonly ? 'combobox' : undefined"
					:aria-readonly="readonly || undefined"
					:aria-expanded="String(isOpen && !readonly)"
					:aria-controls="isOpen ? listboxId : undefined"
					:aria-invalid="error || validationMessage ? 'true' : undefined"
					:aria-describedby="[ attrs['aria-describedby'], validationMessage && validationId ].filter(Boolean).join(' ') || undefined"
					:aria-required="required ? 'true' : undefined"
					aria-haspopup="listbox"
					@click="onTriggerClick"
					@keydown="onTriggerKeydown"
				>
					<FSelectLabel
						class="fui-select-custom-value"
						:options="labelOptions"
						:placeholder="placeholder"
					>
						<template v-if="$slots.value" #default>
							<slot name="value" :value="model" :option="selectedOption" />
						</template>
					</FSelectLabel>
				</button>
			</template>

			<template v-if="$slots.option" #option="slotProps">
				<slot name="option" v-bind="slotProps" />
			</template>

			<template v-if="$slots['group-label']" #group-label="slotProps">
				<slot name="group-label" v-bind="slotProps" />
			</template>

			<template #empty>
				<slot name="empty">{{ emptyText }}</slot>
			</template>
		</FSelectDropdown>
		<FSelectArrow v-if="!isNative" :open="isOpen" />
		<FSelectClear v-if="canClear" :label="clearLabel" @clear="clearValue" />
	</div>
	<p v-if="validationMessage && !isNative" :id="validationId" class="fui-select-custom-error" role="alert">{{ validationMessage }}</p>
</template>

<script setup>
import { computed, nextTick, ref, useAttrs, useId, watch, watchPostEffect } from 'vue';
import { useMediaQuery } from '@vueuse/core';

import FSelectDropdown from '@/select-kit/FSelectDropdown.vue';
import FSelectLabel from '@/select-kit/FSelectLabel.vue';
import FSelectArrow from '@/select-kit/FSelectArrow.vue';
import FSelectClear from '@/select-kit/FSelectClear.vue';
import {
	defaultGetGroupKey,
	defaultGetOptionKey,
	isSelectValueEqual,
	defaultIsOptionDisabled,
	getOptionText,
	isOptionGroup,
	normalizeOptionList,
	serializeOptionValue,
} from '@/select-kit/optionList.js';
import { useSelectionModel } from '@/select-kit/useSelectionModel.js';
import { useSelectPopup } from '@/select-kit/useSelectPopup.js';
import { useSelectForm } from '@/select-kit/useSelectForm.js';
import { SIZE_CHOICES } from './constants.js';


defineOptions({
	name: 'FSelect',
	inheritAttrs: false,
});

/** Selected value. */
const model = defineModel({
	default: null,
});

/** Panel state. Bound with `v-model:open`. */
const isOpen = defineModel('open', {
	type: Boolean,
	default: false,
});

const props = defineProps({
	/** Options and groups in display order. */
	optionList: {
		type: Array,
		default: () => [],
	},

	/** Hint shown in the field when no option is selected. */
	placeholder: {
		type: String,
		default: 'Select…',
	},

	/** Uses the system picker when the primary pointer is `coarse`. */
	nativeOnMobile: {
		type: Boolean,
		default: true,
	},

	/** Field name used when submitting the HTML form. */
	name: String,
	/** ID of the associated HTML form. */
	form: String,

	/** Adds a separate empty option that is valid even in a required field. */
	allowEmpty: Boolean,
	/** Value of the empty option. It is also written when the field is cleared. */
	emptyOptionValue: { default: null },
	/** Label of the separate empty option. */
	emptyOptionLabel: { type: String, default: '---' },
	/** Shows the clear button for an optional field with a selected value. */
	showClearButton: { type: Boolean, default: true },
	/** Accessible name of the clear button. */
	clearLabel: { type: String, default: 'Clear selection' },

	/** ID of the button or native field, used to link it with `<label for>`. */
	id: String,

	/** Field size. */
	size: {
		type: String,
		default: 'm',
		validator: (size) => SIZE_CHOICES.includes(size),
	},

	/** Disables selection and excludes the field from form submission. */
	disabled: Boolean,
	/** Keeps the field focusable and prevents changes to its value. */
	readonly: Boolean,
	/** Requires a selection to submit the form and hides the clear button. */
	required: Boolean,
	/** Applies the error styling to the field. */
	error: Boolean,

	/** Density of rows and group headings in the panel. */
	density: {
		type: String,
		default: 'default',
		validator: (density) => [ 'default', 'compact' ].includes(density),
	},

	/** Message shown when there are no options. */
	emptyText: {
		type: String,
		default: 'No options',
	},

	/** Function that compares the model value with option values. */
	isValueEqual: {
		type: Function,
		default: isSelectValueEqual,
	},
	/** Returns a stable key for an option row. */
	getOptionKey: {
		type: Function,
		default: defaultGetOptionKey,
	},
	/** Returns a stable key for a group. */
	getGroupKey: {
		type: Function,
		default: defaultGetGroupKey,
	},
	/** Component for the row content in the dropdown panel. */
	optionComponent: {
		type: [ Object, Function, String ],
		default: null,
	},

	/** Converts a value to a string for the HTML form. */
	serializeValue: {
		type: Function,
		default: serializeOptionValue,
	},

	/** Additional CSS classes for the dropdown panel. */
	dropdownClass: {
		type: [ String, Array, Object ],
		default: null,
	},
	/** Preferred panel position relative to the button. */
	placement: {
		type: String,
		default: 'bottom-start',
	},
	/** Distance between the button and the panel in pixels. */
	offset: {
		type: Number,
		default: 8,
	},
	/** Selector or DOM element to mount the panel into. */
	teleportTo: {
		type: [ String, Object ],
		default: 'body',
	},
});

const attrs = useAttrs();
const nativeSelectRef = ref(null);
const generatedTriggerId = `fui-select-trigger-${useId()}`;
const triggerId = computed(() => props.id ?? generatedTriggerId);
const isEmptyValue = (value) => props.isValueEqual(value, props.emptyOptionValue);
const canClear = computed(() => props.showClearButton && !props.required && !props.readonly && !props.disabled && model.value != null && !isEmptyValue(model.value));

// `(pointer: coarse)` - the primary input is a finger (phones, tablets)
const isCoarsePointer = useMediaQuery('(pointer: coarse)');
const isNative = computed(() => !props.readonly && props.nativeOnMobile && isCoarsePointer.value);

const rootClass = computed(() => [
	attrs.class,
	'fui-select',
	'fui-select-custom',
	`fui-select-size-${props.size}`,
	{ 'has-error': props.error || validationMessage.value, 'is-open': isOpen.value, 'is-keyboard-active': keyboardActive.value },
]);

const controlAttrs = computed(() => {
	const {
		class: __class,
		style: __style,
		...result
	} = attrs;
	return result;
});

// Reserve the configured empty value for the generated empty option.
const effectiveOptionList = computed(() => {
	const isRegularOption = (option) => option.value != null && !isEmptyValue(option.value);
	const options = props.optionList.flatMap((item) => {
		if (isOptionGroup(item)) return [ { ...item, options: item.options.filter(isRegularOption) } ];
		return isRegularOption(item) ? [ item ] : [];
	});
	return props.allowEmpty
		? [ { value: props.emptyOptionValue, label: props.emptyOptionLabel }, ...options ]
		: options;
});
const normalized = computed(() => normalizeOptionList(effectiveOptionList.value, props.getGroupKey));
const normalizedItems = computed(() => normalized.value.items);
const flatOptions = computed(() => normalized.value.options);

const { selectedOptions, select } = useSelectionModel(model, {
	optionList: flatOptions,
	isEmptyValue: (value) => !(props.allowEmpty && isEmptyValue(value)) && (value == null || isEmptyValue(value)),
	isValueEqual: (a, b) => props.isValueEqual(a, b),
});
const selectedOption = computed(() => selectedOptions.value[0] ?? null);
const missingOption = computed(() => !selectedOption.value && model.value != null && !isEmptyValue(model.value)
	? { value: model.value }
	: null);
// The hidden option preserves submission when the current value has no selectable row.
const fallbackOption = computed(() => defaultIsOptionDisabled(selectedOption.value)
	? selectedOption.value
	: missingOption.value);
const labelOptions = computed(() => missingOption.value
	? [ missingOption.value ]
	: selectedOptions.value);
const selectedIndex = computed(() => flatOptions.value.indexOf(selectedOption.value));
const selectedValues = computed(() => selectedOption.value ? [ model.value ] : []);

const selectOption = (option) => {
	if (props.disabled || props.readonly || defaultIsOptionDisabled(option)) return;
	select(option);
	close({ restoreFocus: true });
};

const onNativeChange = (event) => {
	if (props.readonly) return syncNativeSelect();
	const { selectedIndex: index, options } = event.target;
	// Native indices include the placeholder and the hidden fallback, when present.
	const optionOffset = options[1]?.hidden ? 2 : 1;
	const option = flatOptions.value[index - optionOffset];
	if (option && !defaultIsOptionDisabled(option)) select(option);
	else if (index <= 0 && !props.required) model.value = props.emptyOptionValue;
	nextTick(syncNativeSelect);
};


const {
	triggerRef, dropdownRef, highlightedIndex, keyboardActive, open, close,
	onTriggerClick, onTriggerKeydown, onListboxKeydown, onOptionPointerInteraction,
} = useSelectPopup({
	props, isOpen, isNative, flatOptions, selectedIndex,
	currentIndex: () => flatOptions.value.findIndex(option =>
		!defaultIsOptionDisabled(option) && props.isValueEqual(option.value, model.value)
	),
	onSelect: selectOption,
	closeOnEmptyConfirm: true,
});

watch(isNative, (native) => {
	if (native) isOpen.value = false;
});

const focus = () => (isNative.value ? nativeSelectRef.value : triggerRef.value)?.focus();

const clearValue = () => {
	if (!canClear.value) return;
	model.value = props.emptyOptionValue;
	close();
	nextTick(focus);
};

const syncNativeSelect = () => {
	const element = nativeSelectRef.value;
	if (!element) return;
	// Index preserves option identity even when serialized values are identical.
	element.selectedIndex = fallbackOption.value ? 1 : selectedIndex.value + 1;
	if (validationMessage.value) validationMessage.value = element.validationMessage;
};
watchPostEffect(() => {
	// Rerun after options, value serialization or validity attributes are patched.
	void model.value;
	void flatOptions.value;
	void props.required;
	void props.readonly;
	void props.disabled;
	syncNativeSelect();
});

const { validationMessage, validationId, onInvalid } = useSelectForm({
	formSelect: nativeSelectRef,
	formId: () => props.form,
	focus, close,
	useNativeValidation: () => isNative.value,
	snapshot: () => model.value,
	restore(initialValue) {
		model.value = initialValue;
		nextTick(syncNativeSelect);
	},
});

defineExpose({
	open: () => open(),
	close,
	focus,
});
</script>
