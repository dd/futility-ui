<template>
	<div :class="$attrs.class" :style="$attrs.style">
		<div
			ref="listboxRef"
			:id="resolvedId"
			tabindex="-1"
			v-bind="listboxAttrs($attrs)"
			:aria-label="$attrs['aria-label'] || 'Options'"
			:class="[
				'fui-select-options',
				`fui-select-options-density-${density}`,
			]"
			role="listbox"
			:aria-multiselectable="multiple ? 'true' : undefined"
			:aria-busy="loading ? 'true' : undefined"
			:aria-activedescendant="activeOptionId"
			@keydown="$emit('keydown', $event)"
		>
			<template
				v-for="item in normalizedItems"
				:key="item.type === 'group' ? resolveKey('group', item.key) : resolveOptionKey(item)"
			>
				<div
					v-if="item.type === 'group'"
					class="fui-select-option-group"
					role="group"
					:aria-labelledby="resolveGroupLabelId(item.groupIndex)"
				>
					<div
						:id="resolveGroupLabelId(item.groupIndex)"
						class="fui-select-option-group_label"
					>
						<slot
							name="group-label"
							:group="item.group"
							:index="item.groupIndex"
						>{{ item.group.label }}</slot>
					</div>

					<FSelectOption
						v-for="normalizedOption in item.options"
						:key="resolveOptionKey(normalizedOption)"
						:class="{ compact: density === 'compact' }"
						:id="resolveOptionId(normalizedOption.option, normalizedOption.index)"
						:option="normalizedOption.option"
						:index="normalizedOption.index"
						:group="normalizedOption.group"
						:selected="isSelected(normalizedOption.option)"
						:active="normalizedOption.index === activeIndex"
						:disabled="isOptionDisabled(normalizedOption.option)"
						:multiple="multiple"
						:option-component="optionComponent"
						@select="selectOption"
						@pointer-interaction="onPointerInteraction"
					>
						<template #indicator="slotProps">
							<slot name="indicator" v-bind="slotProps">
								<span
									v-if="multiple"
									class="fui-select-option_indicator"
									aria-hidden="true"
								/>
							</slot>
						</template>
						<template v-if="$slots.option" #option="slotProps">
							<slot name="option" v-bind="slotProps" />
						</template>
					</FSelectOption>
				</div>

				<FSelectOption
					v-else
					:class="{ compact: density === 'compact' }"
					:id="resolveOptionId(item.option, item.index)"
					:option="item.option"
					:index="item.index"
					:selected="isSelected(item.option)"
					:active="item.index === activeIndex"
					:disabled="isOptionDisabled(item.option)"
					:multiple="multiple"
					:option-component="optionComponent"
					@select="selectOption"
					@pointer-interaction="onPointerInteraction"
				>
					<template #indicator="slotProps">
						<slot name="indicator" v-bind="slotProps">
							<span
								v-if="multiple"
								class="fui-select-option_indicator"
								aria-hidden="true"
							/>
						</slot>
					</template>
					<template v-if="$slots.option" #option="slotProps">
						<slot name="option" v-bind="slotProps" />
					</template>
				</FSelectOption>
			</template>
		</div>
		<div role="status">
			<div v-if="loading" class="fui-select-options_loading">
				<slot name="loading">{{ loadingText }}</slot>
			</div>
			<div v-else-if="!hideEmpty && !normalizedOptions.length" class="fui-select-options_empty">
				<slot name="empty">{{ emptyText }}</slot>
			</div>
		</div>
	</div>
</template>

<script setup>
import { computed, nextTick, ref, useId, watch } from 'vue';

import FSelectOption from './FSelectOption.vue';
import {
	createListKeyResolver,
	defaultGetGroupKey,
	defaultGetOptionKey,
	defaultIsOptionDisabled,
	normalizeOptionList,
} from './optionList.js';


defineOptions({ name: 'FSelectOptions', inheritAttrs: false });

const props = defineProps({
	/** Listbox ID used as the prefix for row and group IDs. */
	id: String,
	/** Options and groups in display order. */
	optionList: {
		type: Array,
		default: () => [],
	},
	/** Density of option rows and group headings, default or compact. */
	density: {
		type: String,
		default: 'default',
		validator: (density) => [ 'default', 'compact' ].includes(density),
	},
	/** Values used to mark selected rows. */
	selectedValues: {
		type: Array,
		default: () => [],
	},
	/** Enables multiple-selection semantics and row indicators. */
	multiple: Boolean,
	/** Highlighted index in the flat list. Use -1 to clear the highlight. */
	highlightedIndex: {
		type: Number,
		default: -1,
	},
	/** Determines whether an option is disabled. */
	isOptionDisabled: {
		type: Function,
		default: defaultIsOptionDisabled,
	},
	/** Shows the loading status and sets aria-busy. */
	loading: Boolean,
	/** Hides the empty state when the caller provides its own status. */
	hideEmpty: Boolean,
	/** Text for an empty option list. */
	emptyText: {
		type: String,
		default: 'No options',
	},
	/** Text for the loading status. */
	loadingText: {
		type: String,
		default: 'Loading…',
	},
	/** Compares an option value with a selected value. */
	isValueEqual: {
		type: Function,
		default: Object.is,
	},
	/** Returns a row key from the option and its flat index. */
	getOptionKey: {
		type: Function,
		default: defaultGetOptionKey,
	},
	/** Returns a group key from the group and its index. */
	getGroupKey: {
		type: Function,
		default: defaultGetGroupKey,
	},
	/** Returns a row ID. Defaults to the listbox ID and the flat index. */
	getOptionId: {
		type: Function,
		default: null,
	},
	/** Renders the row content when no option slot is supplied. */
	optionComponent: {
		type: [ Object, Function, String ],
		default: null,
	},
});

const emit = defineEmits([
	'select',
	'pointerInteraction',
	'update:highlightedIndex',
	'keydown',
]);
const listboxRef = ref(null);
const generatedId = useId();
const resolvedId = computed(() => props.id ?? `fui-select-options-${generatedId}`);

const listboxAttrs = ({ class: _class, style: _style, ...attrs }) => attrs;

const normalized = computed(() =>
	normalizeOptionList(props.optionList, props.getGroupKey)
);
const normalizedItems = computed(() => normalized.value.items);
const normalizedOptions = computed(() => normalized.value.options);

const resolveKey = createListKeyResolver();
const resolveOptionKey = ({ option, index }) =>
	resolveKey('option', props.getOptionKey(option, index));

const isSelected = (option) =>
	props.selectedValues.some((value) => props.isValueEqual(value, option.value));

const resolveOptionId = (option, index) =>
	props.getOptionId?.(option, index)
	?? `${resolvedId.value}-option-${index}`;

const resolveGroupLabelId = (groupIndex) =>
	`${resolvedId.value}-group-${groupIndex}-label`;

const activeIndex = computed(() => {
	const index = props.highlightedIndex;
	const option = normalizedOptions.value[index];
	return option && !props.isOptionDisabled(option) ? index : -1;
});

const activeOptionId = computed(() => {
	const index = activeIndex.value;
	if (index >= 0) return resolveOptionId(normalizedOptions.value[index], index);
});

const onPointerInteraction = (event) => {
	if (props.highlightedIndex >= 0) emit('update:highlightedIndex', -1);
	emit('pointerInteraction', event);
};

const selectOption = (option, index) => {
	if (props.isOptionDisabled(option)) return;
	emit('select', option, index);
};

const scrollToOption = (index) => {
	const option = normalizedOptions.value[index];
	if (!option || !listboxRef.value) return;

	listboxRef.value.ownerDocument.getElementById(resolveOptionId(option, index))?.scrollIntoView({
		block: 'center',
		inline: 'nearest',
		behavior: 'instant',
	});
};

watch(activeIndex, (index) => {
	if (index >= 0) nextTick(() => scrollToOption(index));
});

watch(
	() => normalizedOptions.value.length,
	(length) => {
		if (props.highlightedIndex >= length) emit('update:highlightedIndex', -1);
	},
);

defineExpose({
	focus: () => listboxRef.value?.focus(),
	scrollToOption,
});
</script>
