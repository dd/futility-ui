<template>
	<div
		:class="rootClass"
		:style="attrs.style"
	>
		<select ref="formSelect" multiple class="fui-multi-select-form" tabindex="-1" aria-hidden="true"
			:name="name" :form="form" :disabled="disabled" :required="required && !readonly" @invalid="onInvalid">
			<option v-for="(value, index) in selectedValues" :key="index" :value="serializeValue(value)" selected />
		</select>

		<template v-if="isNative">
			<component :is="disabled ? 'button' : 'span'" :disabled="disabled" class="fui-select-select fui-multi-select-trigger" aria-hidden="true">
				<FSelectLabel :options="selectedOptions" :placeholder="placeholder" :format-count="formatCount">
					<template v-if="$slots.value || valueFormatter" #default>
						<slot name="value" v-bind="valueSlot">{{ formattedValue }}</slot>
					</template>
				</FSelectLabel>
			</component>
			<select ref="nativeSelectRef" v-bind="controlAttrs" :id="triggerId" multiple size="1"
				:form="form" class="fui-multi-select-picker" :disabled="disabled" :aria-required="required"
				:aria-invalid="error || !!validationMessage" :aria-describedby="describedBy"
				@pointerdown="captureOrder" @change="onNativeChange">
				<template v-for="item in normalized.items" :key="item.type === 'group' ? 'g'+item.groupIndex : item.index">
					<optgroup v-if="item.type === 'group'" :label="item.group.label">
						<option v-for="entry in item.options" :key="entry.index" :value="entry.index"
							:selected="isSelected(entry.option)" :disabled="defaultIsOptionDisabled(entry.option)">
							{{ getOptionText(entry.option) }}
						</option>
					</optgroup>
					<option v-else :value="item.index" :selected="isSelected(item.option)" :disabled="defaultIsOptionDisabled(item.option)">
						{{ getOptionText(item.option) }}
					</option>
				</template>
			</select>
		</template>

		<FSelectDropdown
			v-if="!isNative"
			ref="dropdownRef"
			:open="isOpen && !readonly"
			@update:open="isOpen = $event && !readonly"
			:class="[ 'fui-multi-select-dropdown', dropdownClass ]"
			open-on="manual"
			:listbox-label="attrs['aria-label']"
			:listbox-labelled-by="attrs['aria-labelledby'] || (attrs['aria-label'] ? undefined : triggerId)"
			:option-list="orderedList"
			multiple
			:loading="loading"
			:loading-text="loadingText"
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
			@select="toggleOption"
			@pointer-interaction="onOptionPointerInteraction"
			@keydown="onListboxKeydown"
		>
			<template #trigger="{ listboxId }">
				<button
					ref="triggerRef"
					v-bind="controlAttrs"
					:id="triggerId"
					type="button"
					class="fui-select-select fui-multi-select-trigger"
					:disabled="disabled"
					:role="readonly ? 'combobox' : undefined"
					:aria-readonly="readonly || undefined"
					:aria-expanded="String(isOpen && !readonly)"
					:aria-controls="isOpen ? listboxId : undefined"
					:aria-invalid="error || validationMessage ? 'true' : undefined"
					:aria-describedby="describedBy"
					:aria-required="required ? 'true' : undefined"
					aria-haspopup="listbox"
					@click="onTriggerClick"
					@keydown="onTriggerKeydown"
				>
					<FSelectLabel
						:options="selectedOptions"
						:format-count="formatCount"
						:placeholder="placeholder"
					>
						<template v-if="$slots.value || valueFormatter" #default>
							<slot name="value" v-bind="valueSlot">{{ formattedValue }}</slot>
						</template>
					</FSelectLabel>
				</button>
			</template>

			<template v-if="$slots.option" #option="slotProps">
				<slot name="option" v-bind="slotProps" :toggle="toggleOption" />
			</template>

			<template v-if="$slots['group-label']" #group-label="slotProps">
				<slot name="group-label" v-bind="slotProps" />
			</template>

			<template #empty>
				<slot name="empty">{{ emptyText }}</slot>
			</template>
			<template v-if="$slots.indicator" #indicator="slotProps"><slot name="indicator" v-bind="slotProps" /></template>
			<template v-if="$slots.loading" #loading><slot name="loading" /></template>
			<template v-if="$slots['before-options']" #before-options="slotProps">
				<slot name="before-options" v-bind="{ ...slotProps, ...valueSlot }" />
			</template>
			<template v-if="$slots['after-options']" #after-options="slotProps">
				<slot name="after-options" v-bind="{ ...slotProps, ...valueSlot }" />
			</template>
		</FSelectDropdown>
		<FSelectArrow :open="isOpen" />
		<FSelectClear v-if="showClearButton && canClear" :label="clearLabel" @clear="clearValue" />
	</div>
	<p v-if="validationMessage" :id="validationId" class="fui-multi-select-error" role="alert">{{ validationMessage }}</p>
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
	promoteOptions,
	normalizeOptionList,
	serializeOptionValue,
} from '@/select-kit/optionList.js';
import { useSelectionModel } from '@/select-kit/useSelectionModel.js';
import { useSelectPopup } from '@/select-kit/useSelectPopup.js';
import { useSelectForm } from '@/select-kit/useSelectForm.js';
import { SIZE_CHOICES } from './constants.js';


defineOptions({
	name: 'FMultiSelect',
	inheritAttrs: false,
});

/** Selected values in selection order. An empty selection is the array []. */
const model = defineModel({
	type: Array,
	default: () => [],
});

/** Controls the dropdown panel through v-model:open. */
const isOpen = defineModel('open', {
	type: Boolean,
	default: false,
});

const props = defineProps({
	/** Individual options { value, label, disabled? } or groups { key?, label, options }. */
	optionList: {
		type: Array,
		default: () => [],
	},

	/** Hint shown when nothing is selected. */
	placeholder: {
		type: String,
		default: 'Select…',
	},

	/** Uses the system picker on devices whose primary input is touch. */
	nativeOnMobile: {
		type: Boolean,
		default: true,
	},

	/** Name under which the form submits each selected value. */
	name: String,
	/** ID of the HTML form the field is associated with. */
	form: String,

	/** Shows the clear button for an optional field with selected values. */
	showClearButton: { type: Boolean, default: true },
	/** Accessible name and tooltip of the clear button. */
	clearLabel: { type: String, default: 'Clear selection' },

	/** ID of the visible control, used to link it to an external label. */
	id: String,

	/** Field size. */
	size: {
		type: String,
		default: 'm',
		validator: (size) => SIZE_CHOICES.includes(size),
	},

	/** Disables the field and excludes its values from form submission. */
	disabled: Boolean,
	/** Keeps the field focusable and prevents changes to its value. */
	readonly: Boolean,
	/** Requires at least one selection to submit the form and hides the clear button. */
	required: Boolean,
	/** Applies the error styling to the field. */
	error: Boolean,

	/** Density of rows and group headings in the panel. */
	density: {
		type: String,
		default: 'default',
		validator: (density) => [ 'default', 'compact' ].includes(density),
	},

	/** Text of the empty list when loading is off. */
	emptyText: {
		type: String,
		default: 'No options',
	},

	/** Compares values, for example by object ID. */
	isValueEqual: {
		type: Function,
		default: isSelectValueEqual,
	},
	/** Returns the row key for an option and its index. */
	getOptionKey: {
		type: Function,
		default: defaultGetOptionKey,
	},
	/** Returns the group key for a group and its index. */
	getGroupKey: {
		type: Function,
		default: defaultGetGroupKey,
	},
	/** Component for the row content. The option slot takes precedence. */
	optionComponent: {
		type: [ Object, Function, String ],
		default: null,
	},

	/** Converts one selected value to a string for the HTML form. */
	serializeValue: {
		type: Function,
		default: serializeOptionValue,
	},

	/** Adds CSS classes to the dropdown panel. */
	dropdownClass: {
		type: [ String, Array, Object ],
		default: null,
	},
	/** Preferred panel position relative to the field. */
	placement: {
		type: String,
		default: 'bottom-start',
	},
	/** Distance between the field and the panel in pixels. */
	offset: {
		type: Number,
		default: 8,
	},
	/** CSS selector or DOM element to mount the panel into. */
	teleportTo: {
		type: [ String, Object ],
		default: 'body',
	},

	/** Moves selected options to the top when the list opens. The order is kept until the next opening. */
	selectedFirst: Boolean,
	/** Formats the counter when four or more options are selected. */
	formatCount: { type: Function, default: count => `Selected: ${count}` },

	/** Shows the loading status in the panel. */
	loading: Boolean,
	/** Loading status text. */
	loadingText: {
		type: String,
		default: 'Loading…',
	},

	/** Formats the field label from the selected options and values. */
	valueFormatter: {
		type: Function,
		default: null,
	},
});

const attrs = useAttrs();
const nativeSelectRef = ref(null);
const generatedTriggerId = `fui-select-trigger-${useId()}`;
const triggerId = computed(() => props.id ?? generatedTriggerId);
const formSelect = ref(null);
const canClear = computed(() => !props.required && !props.readonly && !props.disabled && selectedValues.value.length > 0);

// `(pointer: coarse)` - the primary input is a finger (phones, tablets)
const isCoarsePointer = useMediaQuery('(pointer: coarse)');
const isNative = computed(() => !props.readonly && props.nativeOnMobile && isCoarsePointer.value);

const rootClass = computed(() => [
	attrs.class,
	'fui-select',
	'fui-multi-select',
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


const { selectedValues, isSelected, toggle, clear: clearSelection } = useSelectionModel(model, {
	multiple: true,
	optionList: () => normalized.value.options,
	isValueEqual: (a, b) => props.isValueEqual(a, b),
});
const openingValues = ref([]);
const captureOrder = () => { openingValues.value = [...selectedValues.value]; };
watch(isOpen, open => { if (open) captureOrder(); }, { immediate: true, flush: 'sync' });

const orderedList = computed(() => {
	if (!props.selectedFirst || !openingValues.value.length) return props.optionList;
	const pinned = option => openingValues.value.some(value => props.isValueEqual(value, option.value));
	return promoteOptions(props.optionList, pinned);
});
const normalized = computed(() => normalizeOptionList(orderedList.value, props.getGroupKey));
const flatOptions = computed(() => normalized.value.options);
const selectedOptions = computed(() => selectedValues.value.map(value =>
	flatOptions.value.find(option => props.isValueEqual(option.value, value)) ?? { value }
));
const valueSlot = computed(() => ({
	values: selectedValues.value, options: selectedOptions.value, open: isOpen.value, clear: clearValue,
}));
const formattedValue = computed(() => selectedValues.value.length
	? props.valueFormatter?.(selectedOptions.value, selectedValues.value)
	: props.placeholder);
const describedBy = computed(() => [attrs['aria-describedby'], validationMessage.value && validationId].filter(Boolean).join(' ') || undefined);
const selectedIndex = computed(() => flatOptions.value.findIndex(option => isSelected(option) && !defaultIsOptionDisabled(option)));
const toggleOption = option => {
	if (!props.disabled && !props.readonly && !defaultIsOptionDisabled(option)) toggle(option);
};
const onNativeChange = event => {
	const choices = Array.from(event.target.selectedOptions, item => flatOptions.value[Number(item.value)]);
	const keep = selectedValues.value.filter(value => {
		const option = flatOptions.value.find(item => props.isValueEqual(item.value, value));
		return !option || defaultIsOptionDisabled(option) || choices.includes(option);
	});
	model.value = [...keep, ...choices.filter(option => !defaultIsOptionDisabled(option) && !isSelected(option)).map(option => option.value)];
};
const {
	triggerRef, dropdownRef, highlightedIndex, keyboardActive, open, close,
	onTriggerClick, onTriggerKeydown, onListboxKeydown, onOptionPointerInteraction,
} = useSelectPopup({
	props, isOpen, isNative, flatOptions, selectedIndex,
	beforeOpen: captureOrder,
	onSelect: toggleOption,
});

watch([isNative, () => props.disabled], ([native, disabled]) => {
	if (native || disabled) close();
}, { immediate: true });

const focus = () => (isNative.value ? nativeSelectRef.value : triggerRef.value)?.focus();

const clearValue = () => {
	if (!canClear.value) return;
	clearSelection();
	close();
	nextTick(focus);
};

watchPostEffect(() => {
	void selectedValues.value.length;
	void props.disabled;
	void props.required;
	void props.readonly;
	if (validationMessage.value) validationMessage.value = formSelect.value?.validationMessage ?? '';
});

const { validationMessage, validationId, onInvalid } = useSelectForm({
	formSelect,
	formId: () => props.form,
	focus, close,
	snapshot: () => [...selectedValues.value],
	restore(initialValue) {
		model.value = [...initialValue];
		nextTick(() => {
			for (const option of formSelect.value?.options ?? []) option.selected = true;
			for (const option of nativeSelectRef.value?.options ?? []) {
				option.selected = isSelected(flatOptions.value[Number(option.value)]);
			}
		});
	},
});

defineExpose({
	open: () => open(),
	close,
	clear: clearValue,
	focus,
});
</script>
