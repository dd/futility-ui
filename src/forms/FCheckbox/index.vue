<template>
	<input
		:readonly="readonly"
		:aria-readonly="readonly || undefined"
		@click="readonly && $event.preventDefault()"
		v-model="model"
		type="checkbox"
		class="fui-checkbox"
	/>
</template>

<script setup >
defineOptions({ name: 'FCheckbox' });

defineProps({
	/** Keeps the field focusable and prevents changes to its value. */
	readonly: Boolean,
});

defineEmits([ 'update:modelValue' ]);
const model = defineModel({ type: [ Boolean, Array ]});
</script>
