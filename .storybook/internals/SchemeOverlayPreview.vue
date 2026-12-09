<script setup>
import { useId } from 'vue';
import SchemePreview from './SchemePreview.vue';

const id = useId();
</script>

<template>
	<SchemePreview v-slot="{ scheme }">
		<Teleport to="body">
			<div :id="id + '-' + scheme" :style="{ colorScheme: 'only ' + scheme }" />
		</Teleport>
		<slot :scheme="scheme" :teleport-to="'#' + id + '-' + scheme" />
	</SchemePreview>
</template>
