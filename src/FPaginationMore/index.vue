<script setup>
import FButton from '../FButton';

defineOptions({ name: 'FPaginationMore' });

defineProps({
	/** Whether another page can be requested. */
	hasMore: Boolean,
	/** Disables the load-more button. */
	disabled: Boolean,
	/** Shows a loader and prevents activation while a request is running. */
	loading: Boolean,
});

const emit = defineEmits(['loadMore']);
</script>

<template>
	<FButton design="outline" color="gray-200" :disabled="disabled || !hasMore" :busy="loading" @click="emit('loadMore')">
		<slot>Load more</slot>
	</FButton>
</template>
