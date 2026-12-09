<template>
	<span
		class="fui-select-arrow"
		:class="{ 'is-open': open }"
		aria-hidden="true"
	/>
</template>

<script setup>
defineOptions({ name: 'FSelectArrow' });

defineProps({
	/** Reflects popup state without handling clicks or changing it. */
	open: {
		type: Boolean,
		default: false,
	},
});
</script>
