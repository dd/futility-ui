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
} from '@/select-kit/optionList.js';
import { useSelectionModel } from '@/select-kit/useSelectionModel.js';
import { useSelectPopup } from '@/select-kit/useSelectPopup.js';
import { useSelectForm } from '@/select-kit/useSelectForm.js';
import { SIZE_CHOICES } from './constants.js';


defineOptions({
	name: 'FSelectCustom',
	inheritAttrs: false,
});

/** Выбранное значение. */
const model = defineModel({
	default: null,
});

/** Состояние панели. Связывается через `v-model:open`. */
const isOpen = defineModel('open', {
	type: Boolean,
	default: false,
});

const props = defineProps({
	/** Опции и группы в порядке отображения. */
	optionList: {
		type: Array,
		default: () => [],
	},

	/** Подсказка в поле без выбранной опции. */
	placeholder: {
		type: String,
		default: 'Select…',
	},

	/** Включает системный список при основном указателе типа `coarse`. */
	nativeOnMobile: {
		type: Boolean,
		default: true,
	},

	/** Имя поля при отправке HTML-формы. */
	name: String,
	/** ID связанной HTML-формы. */
	form: String,

	/** Добавляет отдельную пустую опцию, допустимую и в обязательном поле. */
	allowEmpty: Boolean,
	/** Значение пустой опции. Оно же записывается при очистке. */
	emptyOptionValue: { default: null },
	/** Подпись отдельной пустой опции. */
	emptyOptionLabel: { type: String, default: '---' },
	/** Доступное имя кнопки очистки. */
	clearLabel: { type: String, default: 'Clear selection' },

	/** ID кнопки или нативного поля для связи с `<label for>`. */
	id: String,

	/** Размер поля. */
	size: {
		type: String,
		default: 'm',
		validator: (size) => SIZE_CHOICES.includes(size),
	},

	/** Блокирует выбор и исключает поле из отправки формы. */
	disabled: Boolean,
	/** Требует выбора для отправки формы и скрывает кнопку очистки. */
	required: Boolean,
	/** Включает оформление поля с ошибкой. */
	error: Boolean,

	/** Плотность строк и заголовков групп в панели. */
	density: {
		type: String,
		default: 'default',
		validator: (density) => [ 'default', 'compact' ].includes(density),
	},

	/** Сообщение при отсутствии опций. */
	emptyText: {
		type: String,
		default: 'No options',
	},

	/** Функция сравнения значения модели со значениями опций. */
	isValueEqual: {
		type: Function,
		default: isSelectValueEqual,
	},
	/** Возвращает стабильный ключ строки опции. */
	getOptionKey: {
		type: Function,
		default: defaultGetOptionKey,
	},
	/** Возвращает стабильный ключ группы. */
	getGroupKey: {
		type: Function,
		default: defaultGetGroupKey,
	},
	/** Компонент для содержимого строки в выпадающей панели. */
	optionComponent: {
		type: [ Object, Function, String ],
		default: null,
	},

	/** Преобразует значение в строку для HTML-формы. */
	serializeValue: {
		type: Function,
		default: (value) => {
			if (value == null) return '';
			return typeof value === 'object' ? JSON.stringify(value) : String(value);
		},
	},

	/** Дополнительные CSS-классы выпадающей панели. */
	dropdownClass: {
		type: [ String, Array, Object ],
		default: null,
	},
	/** Предпочтительное положение панели относительно кнопки. */
	placement: {
		type: String,
		default: 'bottom-start',
	},
	/** Расстояние между кнопкой и панелью в пикселях. */
	offset: {
		type: Number,
		default: 8,
	},
	/** Селектор или DOM-элемент для монтирования панели. */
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
const canClear = computed(() => !props.required && !props.disabled && model.value != null && !isEmptyValue(model.value));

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
