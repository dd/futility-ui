<template>
	<input
		:readonly="readonly"
		:aria-readonly="readonly || undefined"
		@click="readonly && $event.preventDefault()"
		v-model="model"
		type="checkbox"
		class="fui-switch fui-binary_switch"
		role="switch"
	/>
</template>

<script setup >
defineOptions({ name: 'FBinarySwitch' });

defineProps({
	/** Keeps the field focusable and prevents changes to its value. */
	readonly: Boolean,
});

defineEmits([ 'update:modelValue' ]);
const model = defineModel({ type: Boolean });
</script>
