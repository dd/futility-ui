<template>
	<FDropdown
		v-model:open="isOpen"
		v-bind="$attrs"
		class="fui-select-dropdown"
		:open-on="openOn"
		:trigger-ref="triggerRef"
		:appearance="appearance"
		:disabled="disabled"
		:match-trigger-width="matchTriggerWidth"
		:close-on-outside="closeOnOutside"
	>
		<template v-if="!triggerRef" #trigger="triggerSlotProps">
			<slot
				name="trigger"
				v-bind="triggerSlotProps"
				:listbox-id="resolvedListboxId"
				:get-option-id="resolveOptionId"
			/>
		</template>

		<template #default="dropdownSlotProps">
			<slot name="before-options" v-bind="dropdownSlotProps" />

			<FSelectOptions
				:id="resolvedListboxId"
				:aria-label="listboxLabel"
				:aria-labelledby="listboxLabelledBy"
				:option-list="optionList"
				:density="density"
				:selected-values="selectedValues"
				:multiple="multiple"
				:highlighted-index="highlightedIndex"
				:is-option-disabled="isOptionDisabled"
				:loading="loading"
				:empty-text="emptyText"
				:loading-text="loadingText"
				:is-value-equal="isValueEqual"
				:get-option-key="getOptionKey"
				:get-group-key="getGroupKey"
				:get-option-id="resolveOptionId"
				:option-component="optionComponent"
				@select="(option, index) => $emit('select', option, index)"
				@pointer-interaction="$emit('pointerInteraction', $event)"
				@update:highlighted-index="$emit('update:highlightedIndex', $event)"
				@keydown="$emit('keydown', $event)"
			>
				<template #indicator="slotProps">
					<slot name="indicator" v-bind="slotProps">
						<span
							v-if="multiple"
							class="fui-select-option_indicator"
							aria-hidden="true"
						>{{ slotProps.selected ? '✓' : '' }}</span>
					</slot>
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
				<template #loading>
					<slot name="loading">{{ loadingText }}</slot>
				</template>
			</FSelectOptions>

			<slot name="after-options" v-bind="dropdownSlotProps" />
		</template>
	</FDropdown>
</template>

<script setup>
import { nextTick, useId } from 'vue';

import FDropdown from '@/FDropdown';
import FSelectOptions from './FSelectOptions.vue';


defineOptions({
	name: 'FSelectDropdown',
	inheritAttrs: false,
});

/** Управляет открытостью панели через v-model:open. */
const isOpen = defineModel('open', {
	type: Boolean,
	default: false,
});

const props = defineProps({
	/** ID внутреннего списка; по умолчанию генерируется. */
	listboxId: String,
	/** Доступное имя списка. */
	listboxLabel: String,
	/** ID элементов, которые образуют доступное имя списка. */
	listboxLabelledBy: String,
	/** Опции и группы в порядке отображения. */
	optionList: {
		type: Array,
		default: () => [],
	},
	/** Плотность строк и заголовков групп: default или compact. */
	density: {
		type: String,
		default: 'default',
		validator: (density) => [ 'default', 'compact' ].includes(density),
	},
	/** Массив выбранных значений для отметки строк. */
	selectedValues: {
		type: Array,
		default: () => [],
	},
	/** Включает множественный выбор и индикаторы строк. */
	multiple: Boolean,
	/** Индекс подсвеченной опции в плоском списке; -1 снимает подсветку. */
	highlightedIndex: {
		type: Number,
		default: -1,
	},
	/** Определяет, какие опции недоступны для выбора. */
	isOptionDisabled: Function,
	/** Показывает статус загрузки и устанавливает aria-busy. */
	loading: Boolean,
	/** Текст при отсутствии опций. */
	emptyText: {
		type: String,
		default: 'No options',
	},
	/** Текст статуса загрузки. */
	loadingText: {
		type: String,
		default: 'Loading…',
	},
	/** Способ открытия панели: click, hover или manual. */
	openOn: {
		type: String,
		default: 'click',
	},
	/** Внешний элемент-триггер вместо слота trigger. */
	triggerRef: {
		type: Object,
		default: null,
	},
	/** Приравнивает ширину панели к ширине триггера. */
	matchTriggerWidth: {
		type: Boolean,
		default: true,
	},
	/** Закрывает панель по клику снаружи. */
	closeOnOutside: {
		type: Boolean,
		default: true,
	},
	/** Визуальный вариант панели FDropdown. */
	appearance: {
		type: String,
		default: 'select',
	},
	/** Запрещает открытие панели. */
	disabled: Boolean,
	/** Функция сравнения значения опции с выбранным значением. */
	isValueEqual: {
		type: Function,
		default: Object.is,
	},
	/** Возвращает ключ строки по опции и её индексу. */
	getOptionKey: {
		type: Function,
		default: (option, index) => option?.value ?? index,
	},
	/** Возвращает ключ группы по её данным и индексу. */
	getGroupKey: {
		type: Function,
		default: (group, index) => group?.key ?? group?.label ?? index,
	},
	/** Возвращает id строки; по умолчанию используется id списка и индекс. */
	getOptionId: {
		type: Function,
		default: null,
	},
	/** Компонент содержимого строки, если не передан слот option. */
	optionComponent: {
		type: [ Object, Function, String ],
		default: null,
	},
});

defineEmits([
	'select',
	'pointerInteraction',
	'update:highlightedIndex',
	'keydown',
]);

const generatedId = useId();
const resolvedListboxId = props.listboxId ?? `fui-select-listbox-${generatedId}`;

const resolveOptionId = (option, index) =>
	props.getOptionId?.(option, index)
	?? `${resolvedListboxId}-option-${index}`;

defineExpose({
	listboxId: resolvedListboxId,
	getOptionId: resolveOptionId,
	focusListbox: async () => {
		await nextTick();
		const listbox = typeof document === 'undefined'
			? null
			: document.getElementById(resolvedListboxId);
		listbox?.focus();
	},
});
</script>
