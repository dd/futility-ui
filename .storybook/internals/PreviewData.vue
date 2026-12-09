<template>
	<pre class="sbfui-pre">{{ JSON.stringify(value, null, 2) ?? emptyText }}</pre>
</template>

<script setup>
defineProps({
	value: null,
	emptyText: { type: String, default: 'Unavailable' },
});
</script>
