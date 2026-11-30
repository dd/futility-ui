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
			:required="required"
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
			v-model:open="isOpen"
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
					:aria-expanded="String(isOpen)"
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
import { computed, nextTick, onMounted, ref, useAttrs, useId, watch, watchPostEffect } from 'vue';
import { useMediaQuery, useTimeoutFn } from '@vueuse/core';

import FSelectDropdown from '@/forms/select-kit/FSelectDropdown.vue';
import FSelectLabel from '@/forms/select-kit/FSelectLabel.vue';
import FSelectArrow from '@/forms/select-kit/FSelectArrow.vue';
import FSelectClear from '@/forms/select-kit/FSelectClear.vue';
import {
	defaultGetGroupKey,
	defaultGetOptionKey,
	defaultIsOptionDisabled,
	getOptionText,
	isOptionGroup,
	isSelectValueEqual,
	normalizeOptionList,
} from '@/forms/select-kit/optionList.js';
import { useSelectionModel } from '@/forms/select-kit/useSelectionModel.js';
import { useListboxNavigation } from '@/forms/select-kit/useListboxNavigation.js';
import { SIZE_CHOICES } from './constants.js';


defineOptions({
	name: 'FSelectCustom',
	inheritAttrs: false,
});

const model = defineModel({
	default: null,
});

const isOpen = defineModel('open', {
	type: Boolean,
	default: false,
});

const props = defineProps({
	/** Options in `{ value, label, disabled? }` format or `{ key?, label, options }` groups. */
	optionList: {
		type: Array,
		default: () => [],
	},

	/** Text displayed when nothing is selected. */
	placeholder: {
		type: String,
		default: 'Select…',
	},

	/**
	 * Use the system picker (native `<select>`) on touch devices.
	 * Turn off when options need custom rendering (`#option`, `optionComponent`):
	 * the native picker shows plain labels only.
	 */
	nativeOnMobile: {
		type: Boolean,
		default: true,
	},

	/** Native form field name. */
	name: String,
	form: String,

	/** Adds an explicit, valid empty option to the list. */
	allowEmpty: Boolean,
	emptyOptionValue: { default: null },
	emptyOptionLabel: { type: String, default: '---' },
	clearLabel: { type: String, default: 'Clear selection' },

	/** ID applied to the interactive element (button or native select). */
	id: String,

	/** Control size. */
	size: {
		type: String,
		default: 'm',
		validator: (size) => SIZE_CHOICES.includes(size),
	},

	disabled: Boolean,
	required: Boolean,
	error: Boolean,

	/** Visual density of option rows and group labels. */
	density: {
		type: String,
		default: 'default',
		validator: (density) => [ 'default', 'compact' ].includes(density),
	},

	emptyText: {
		type: String,
		default: 'No options',
	},

	isValueEqual: {
		type: Function,
		default: isSelectValueEqual,
	},
	getOptionKey: {
		type: Function,
		default: defaultGetOptionKey,
	},
	getGroupKey: {
		type: Function,
		default: defaultGetGroupKey,
	},
	optionComponent: {
		type: [ Object, Function, String ],
		default: null,
	},

	/** Converts the selected value to the string submitted by the native select. */
	serializeValue: {
		type: Function,
		default: (value) => {
			if (value == null) return '';
			return typeof value === 'object' ? JSON.stringify(value) : String(value);
		},
	},

	dropdownClass: {
		type: [ String, Array, Object ],
		default: null,
	},
	placement: {
		type: String,
		default: 'bottom-start',
	},
	offset: {
		type: Number,
		default: 8,
	},
	teleportTo: {
		type: [ String, Object ],
		default: 'body',
	},
});

const attrs = useAttrs();
const dropdownRef = ref(null);
const triggerRef = ref(null);
const nativeSelectRef = ref(null);
const generatedTriggerId = `fui-select-trigger-${useId()}`;
const triggerId = computed(() => props.id ?? generatedTriggerId);
const validationMessage = ref('');
const validationId = `fui-select-validation-${useId()}`;
const isEmptyValue = (value) => props.isValueEqual(value, props.emptyOptionValue);
const canClear = computed(() => !props.required && !props.disabled && model.value != null && !isEmptyValue(model.value));
const keyboardActive = ref(false);
let shouldFocusListbox = false;

// `(pointer: coarse)` - the primary input is a finger (phones, tablets)
const isCoarsePointer = useMediaQuery('(pointer: coarse)');
const isNative = computed(() => props.nativeOnMobile && isCoarsePointer.value);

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

const {
	highlightedIndex,
	highlightValue,
	handleKeydown,
	first,
	last,
	reset,
	typeahead,
} = useListboxNavigation(flatOptions, {
	getOptionKey: (option, index) => props.getOptionKey(option, index),
});


const focusListbox = (scrollToIndex) => {
	nextTick(() => dropdownRef.value?.focusListbox(scrollToIndex));
};

const open = ({ keyboard = false } = {}) => {
	if (props.disabled || isNative.value) return;
	keyboardActive.value = keyboard;
	// Keyboard opening starts from the current value, like a native select
	if (keyboard) highlightValue(model.value, props.isValueEqual);
	else reset();
	// Focus moves when the list is actually rendered: with a controlled `v-model:open`
	// the parent may apply the new state later than the next tick
	shouldFocusListbox = true;
	isOpen.value = true;
};

const close = ({ restoreFocus = false } = {}) => {
	isOpen.value = false;
	keyboardActive.value = false;
	reset();
	if (restoreFocus) nextTick(() => triggerRef.value?.focus());
};

const selectOption = (option) => {
	if (props.disabled || defaultIsOptionDisabled(option)) return;
	select(option);
	close({ restoreFocus: true });
};

const onNativeChange = (event) => {
	const { selectedIndex: index, options } = event.target;
	// Native indices include the placeholder and the hidden fallback, when present.
	const optionOffset = options[1]?.hidden ? 2 : 1;
	const option = flatOptions.value[index - optionOffset];
	if (option && !defaultIsOptionDisabled(option)) select(option);
	else if (index <= 0 && !props.required) model.value = props.emptyOptionValue;
	nextTick(syncNativeSelect);
};


const onTriggerClick = () => {
	if (isOpen.value) close();
	else open();
};

const onOptionPointerInteraction = () => {
	keyboardActive.value = false;
	reset();
};

const onTriggerKeydown = (event) => {
	if (isOpen.value) return;

	if (event.key === 'Enter' || event.key === ' ') {
		// Prevents the native click: the button would otherwise open the list a second time
		event.preventDefault();
		open({ keyboard: true });
	} else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
		event.preventDefault();
		open({ keyboard: true });
		if (highlightedIndex.value < 0) {
			if (event.key === 'ArrowDown') first();
			else last();
		}
	} else if (
		event.key.length === 1
		&& !event.ctrlKey
		&& !event.metaKey
		&& !event.altKey
	) {
		open({ keyboard: true });
		typeahead(event.key);
	}
};

const onListboxKeydown = (event) => {
	keyboardActive.value = true;

	if (event.key === 'Tab') {
		// Focus goes back to the trigger first, so Tab continues from it in document order
		close();
		triggerRef.value?.focus();
		return;
	}

	// Mouse-opened list has no highlight yet: arrows start from the current value
	if (
		highlightedIndex.value < 0
		&& (event.key === 'ArrowDown' || event.key === 'ArrowUp')
		&& highlightValue(model.value, props.isValueEqual) >= 0
	) {
		event.preventDefault();
		return;
	}

	const action = handleKeydown(event, {
		onSelect: selectOption,
		onEscape: () => close({ restoreFocus: true }),
	});
	if (action === 'noop') close({ restoreFocus: true });
};

watch(isOpen, (value) => {
	if (value) {
		if (shouldFocusListbox) focusListbox(keyboardActive.value ? -1 : selectedIndex.value);
	} else {
		keyboardActive.value = false;
		reset();
	}
	shouldFocusListbox = false;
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
	void props.disabled;
	syncNativeSelect();
});

const { start: focusAfterValidation } = useTimeoutFn(() => {
	const element = nativeSelectRef.value;
	if (isNative.value || !element?.willValidate || element.validity.valid) return;

	const firstInvalid = Array.from(element.form?.elements ?? []).find(control =>
		control.willValidate && !control.validity.valid
	);
	if (!element.form || firstInvalid === element) {
		close();
		focus();
	}
}, 0, { immediate: false });

const onInvalid = (event) => {
	if (isNative.value) return;
	event.preventDefault();
	validationMessage.value = event.target.validationMessage;
	// The browser can focus another invalid field after all invalid events have fired.
	focusAfterValidation();
};

onMounted(() => {
	const initialValue = model.value;
	watchPostEffect((onCleanup) => {
		// Reading form also rebinds the listener when the form prop changes.
		void props.form;
		const owner = nativeSelectRef.value?.form;
		if (!owner) return;
		let resetTimer;
		const onReset = (event) => {
			clearTimeout(resetTimer);
			// Native reset runs after the event, including its microtask checkpoint.
			resetTimer = setTimeout(() => {
				if (event.defaultPrevented) return;
				model.value = initialValue;
				validationMessage.value = '';
				close();
				nextTick(syncNativeSelect);
			}, 0);
		};
		owner.addEventListener('reset', onReset);
		onCleanup(() => {
			owner.removeEventListener('reset', onReset);
			clearTimeout(resetTimer);
		});
	});
});

defineExpose({
	open: () => open(),
	close,
	focus,
});
</script>
