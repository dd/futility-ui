<template>
	<textarea
		v-model="model"
		:readonly="readonly"
		class="fui-textarea"
		:class="[
			`fui-textarea-size-${size}`,
			{
				'has-error': error,
			},
		]"
	/>
</template>


<script setup >
defineOptions({ name: 'FTextarea' });

const model = defineModel({
	type: String,
});
defineProps({
	/** Keeps the field focusable and prevents changes to its value. */
	readonly: Boolean,
	/** Predefined size of the textarea. */
	size: {
		type: String,
		default: 'm',
	},

	/** Whether to display the textarea in an error state. */
	error: Boolean,
});
</script>
