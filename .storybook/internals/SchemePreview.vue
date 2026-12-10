<script setup>
defineProps({ columnClass: String });
</script>

<template>
	<div class="sbpst-scheme_preview sbpst-row">
		<div v-for="scheme in ['light', 'dark']" :key="scheme" :class="['sbpst-' + scheme, columnClass]" :style="{ colorScheme: scheme }">
			<slot :scheme="scheme" />
		</div>
	</div>
</template>
