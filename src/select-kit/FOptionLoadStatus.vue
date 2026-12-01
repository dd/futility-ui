<template>
	<div v-if="error || hasNext" class="fui-select-combo-status">
		<template v-if="error">
			<span class="fui-select-combo-request-error" role="status">
				{{ texts.requestError ?? (hasOptions ? 'Could not load more options' : 'Could not load options') }}
			</span>
			<button type="button" @click="$emit('retry')">{{ texts.retry ?? 'Retry' }}</button>
		</template>
		<button v-else type="button" :disabled="loading" @click="$emit('load-more')">
			{{ loading ? (texts.loading ?? 'Loading…') : (texts.loadMore ?? 'Load more') }}
		</button>
	</div>
</template>

<script setup>
defineProps({
	error: Boolean,
	hasOptions: Boolean,
	hasNext: Boolean,
	loading: Boolean,
	texts: { type: Object, default: () => ({}) },
});
defineEmits(['retry', 'load-more']);
</script>
