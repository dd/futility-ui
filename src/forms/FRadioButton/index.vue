<template>
	<input
		:readonly="readonly"
		:aria-readonly="readonly || undefined"
		@click="readonly && $event.preventDefault()"
		@keydown="onKeydown"
		v-model="model"
		type="radio"
		class="fui-radiobutton"
	/>
</template>

<script setup >
defineOptions({ name: 'FRadioButton' });

const props = defineProps({
	/** Keeps the field focusable and prevents changes to its value. */
	readonly: Boolean,
});

defineEmits([ 'update:modelValue' ]);
const model = defineModel({ type: [ Number, String ]});

function onKeydown(event) {
	if (props.readonly && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
		event.preventDefault();
	}
}
</script>
