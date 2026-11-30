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
	/** Row ID referenced by the listbox through aria-activedescendant. */
	id: String,
	/** Option data with a value and an optional label. */
	option: {
		type: Object,
		required: true,
	},
	/** Index in the flat option list, passed to the select event. */
	index: {
		type: Number,
		required: true,
	},
	/** Group containing the option. */
	group: {
		type: Object,
		default: null,
	},
	/** Marks the row as selected through aria-selected and .is-current. */
	selected: Boolean,
	/** Highlights the row for keyboard selection. */
	active: Boolean,
	/** Prevents selection of the option. */
	disabled: Boolean,
	/** Shows the default multiple-selection indicator. */
	multiple: Boolean,
	/** Renders the row content when no option slot is supplied. */
	optionComponent: {
		type: [ Object, Function, String ],
		default: null,
	},
});

defineEmits([ 'select', 'pointerInteraction' ]);
</script>
