<template>
	<button
		:id="id"
		type="button"
		role="option"
		tabindex="-1"
		class="fui-dropdown-select_option multiline fui-select-option"
		:class="{
			'is-current': selected,
			'is-active': active,
		}"
		:aria-selected="String(selected)"
		:aria-disabled="disabled ? 'true' : undefined"
		:disabled="disabled"
		@mousedown.prevent
		@pointerdown="$emit('pointerInteraction', $event)"
		@pointermove="$emit('pointerInteraction', $event)"
		@click="$emit('select', option, index)"
	>
		<slot
			name="indicator"
			:option="option"
			:selected="selected"
			:active="active"
			:disabled="disabled"
			:group="group"
		>
			<span
				v-if="multiple"
				class="fui-select-option_indicator"
				aria-hidden="true"
			/>
		</slot>

		<span
			class="fui-select-option_label"
			:class="{ 'fui-select-option_text': !$slots.option && !optionComponent }"
		>
			<slot
				name="option"
				:option="option"
				:selected="selected"
				:active="active"
				:disabled="disabled"
				:group="group"
			>
				<component
					:is="optionComponent"
					v-if="optionComponent"
					:option="option"
					:selected="selected"
					:active="active"
					:disabled="disabled"
					:group="group"
				/>
				<template v-else>{{ getOptionText(option) }}</template>
			</slot>
		</span>
	</button>
</template>

<script setup>
import { getOptionText } from './optionList.js';
defineOptions({ name: 'FSelectOption' });

defineProps({
	/** ID строки для связи со списком через aria-activedescendant. */
	id: String,
	/** Данные опции с value и необязательным label. */
	option: {
		type: Object,
		required: true,
	},
	/** Индекс опции в плоском списке, передаваемый в событии select. */
	index: {
		type: Number,
		required: true,
	},
	/** Группа, к которой относится опция. */
	group: {
		type: Object,
		default: null,
	},
	/** Отмечает выбранную опцию через aria-selected и .is-current. */
	selected: Boolean,
	/** Подсвечивает строку для выбора с клавиатуры. */
	active: Boolean,
	/** Запрещает выбор опции. */
	disabled: Boolean,
	/** Показывает стандартный индикатор множественного выбора. */
	multiple: Boolean,
	/** Компонент содержимого строки, если не передан слот option. */
	optionComponent: {
		type: [ Object, Function, String ],
		default: null,
	},
});

defineEmits([ 'select', 'pointerInteraction' ]);
</script>
