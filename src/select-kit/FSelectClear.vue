<template>
	<button
		type="button"
		class="fui-select-clear"
		:aria-label="label"
		:title="label"
		:disabled="disabled"
		@click="$emit('clear', $event)"
	>
		<FIcon :stroke-width="1.6" name="close" />
	</button>
</template>

<script setup>
import FIcon from '@/FIcon';

defineOptions({ name: 'FSelectClear' });

defineProps({
	/** Accessible name and tooltip for the clear button. */
	label: { type: String, default: 'Clear selection' },
	/** Prevents activation of the clear button. */
	disabled: Boolean,
});

defineEmits([ 'clear' ]);
</script>
