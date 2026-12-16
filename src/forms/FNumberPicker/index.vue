<template>
	<div
		class="fui-number-picker"
		:class="[
			$attrs.class,
			`fui-np-size-${size}`,
			{
				'has-error': error,
				'is-disabled': disabled,
				'is-readonly': readonly,
			},
		]"
	>
		<button
			type="button"
			class="fui-np-btn fui-np-decrease"
			:title="texts.decrease"
			:tabindex="buttonsTabIndex"
			:disabled="disabled || readonly || (disabledDecrease && !allowExtremeClicks)"
			@click="decrease"
		>
			<FIcon :stroke-width="size === 'xl' ? 2 : 1.6" name="minus" class="fui-np-icon" />
		</button>

		<input
			v-model="model"
			:readonly="readonly || disableInput"
			type="number"
			class="fui-np-input"
			:class="{
				'fui-np-input-pseudo_active': disableInput,
			}"
			:disabled="disabled"
			:min="min"
			:max="max"
			v-bind="inputAttrs()"
		>

		<button
			type="button"
			class="fui-np-btn fui-np-increase"
			:title="texts.increase"
			:tabindex="buttonsTabIndex"
			:disabled="disabled || readonly || (disabledIncrease && !allowExtremeClicks)"
			@click="increase"
		>
			<FIcon :stroke-width="size === 'xl' ? 2 : 1" name="plus" class="fui-np-icon" />
		</button>
	</div>
</template>

<script setup >
import { computed, useAttrs } from 'vue';
import FIcon from '@/FIcon';


const DEFAULT_TEXTS = {
	decrease: 'Decrease',
	increase: 'Increase',
};

defineOptions({
	name: 'FNumberPicker',
	inheritAttrs: false,
});
const model = defineModel({
	type: Number,
	default: 0,
});
const props = defineProps({
	/** Keeps the field focusable and prevents changes to its value. */
	readonly: Boolean,
	/** Min value. */
	min: {
		type: Number,
		default: undefined,
	},

	/** Max value. */
	max: {
		type: Number,
		default: undefined,
	},

	/** Disable direct input editing. The value can only be changed via buttons. */
	disableInput: Boolean,

	/** Disabled flag. */
	disabled: Boolean,

	/** Error flag. */
	error: Boolean,

	/** Allow clicks at extreme values. */
	allowExtremeClicks: Boolean,

	/** Allows Tab to focus the +/− buttons. Also enabled when direct input is disabled. */
	focusableButtons: Boolean,

	/**
	 * Predefined size of the component.
	 * @values 3xs, 2xs, xs, s, m, xl
	 */
	size: {
		type: String,
		default: 'm',
	},

	/**
	 * Override default accessibility texts used for button `title` attributes.
	 * Accepts an object with optional keys: `decrease`, `increase`.
	 * Defaults: `{ decrease: 'Decrease', increase: 'Increase' }`.
	 * Use this to provide localized or context-specific labels.
	 */
	texts: {
		type: Object,
		default: () => ({}),
	},
});
const emit = defineEmits([
	'clickDecrease',
	'clickIncrease',
]);

const texts = computed(() => ({
	...DEFAULT_TEXTS,
	...props.texts,
}));
const buttonsTabIndex = computed(() => props.focusableButtons || props.disableInput ? undefined : -1);


// Value ////////////////////////////////////////
const decrease = () => {
	const next = Number(model.value) - 1;
	emit('clickDecrease', next);

	if (!disabledDecrease.value) {
		model.value = props.min === undefined ? next : Math.max(props.min, next);
	}
};
const increase = () => {
	const next = Number(model.value) + 1;
	emit('clickIncrease', next);

	if (!disabledIncrease.value) {
		model.value = props.max === undefined ? next : Math.min(props.max, next);
	}
};
const disabledDecrease = computed(() => {
	return props.min !== undefined && model.value <= props.min;
});
const disabledIncrease = computed(() => {
	return props.max !== undefined && model.value >= props.max;
});


// Attrs ////////////////////////////////////////
const attrs = useAttrs();
function inputAttrs() {
	const { class: __omit, ..._attrs } = attrs; // eslint-disable-line no-unused-vars
	return props.disableInput && !props.readonly ? { ..._attrs, tabindex: -1 } : _attrs;
}
</script>
