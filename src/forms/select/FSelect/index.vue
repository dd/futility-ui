<template>
	<div
		class="fui-select"
		:class="[
			attrs.class,
			`fui-select-size-${size}`,
			{ 'has-error': error },
		]"
	>
		<select
			v-model="model"
			v-bind="inputAttrs"
			class="fui-select-select"
		>
			<option
				v-if="emptyOptionLabel"
				:value="emptyOptionValue"
				v-html="emptyOptionLabel"
			/>
			<option
				v-for="option in optionList"
				:key="option.value"
				:value="option.value"
				:disabled="option.disabled"
				v-html="option.label"
			/>
		</select>
	</div>
</template>

<script setup >
import { computed, useAttrs } from 'vue';

defineOptions({
	name: 'FSelect',
	inheritAttrs: false,
});

/** Значение выбранной опции. */
const model = defineModel({
	// type: [ String, Number, null ],
	default: null,
});

defineProps({
	/** Плоский список опций с полями `value`, `label` и необязательным `disabled`. */
	optionList: {
		type: Array,
		default: () => [],
	},

	/** Подпись отдельной пустой опции. Пустая строка скрывает этот пункт. */
	emptyOptionLabel: String,

	/** Значение, которое записывается в модель при выборе пустой опции. */
	emptyOptionValue: {
		type: null,
		default: null,
	},

	/** Включает оформление поля с ошибкой. */
	error: Boolean,

	/** Размер поля. */
	size: {
		type: String,
		default: 'm',
		// validator: (type) => ['small', 'regular', 'large'].includes(type),
	},
});

const attrs = useAttrs();

/**
 * Any attributes for select tag - id, name, disabled etc.
 */
const inputAttrs = computed(() => {
	const { class: __omit, ..._attrs } = attrs; // eslint-disable-line no-unused-vars

	return _attrs;
});
</script>
